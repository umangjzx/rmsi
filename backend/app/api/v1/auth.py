import uuid
import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from app.database import get_db
from app.config import settings
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    create_password_reset_token,
)
from app.core.deps import get_current_user
from app.models.user import User, UserRole
from app.models.organisation import Organisation
from app.models.token import RefreshToken, PasswordResetToken
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    TokenResponse,
    RefreshRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    UserResponse,
    UserUpdate,
)
from app.services.email_service import send_welcome_email, send_password_reset_email
from app.services.google_calendar import build_google_auth_url, exchange_code_for_credentials

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(data: UserRegister, db: AsyncSession = Depends(get_db)):
    # Check if email already exists
    existing = await db.execute(select(User).where(User.email == data.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create organisation if name provided
    org_id = None
    if data.organisation_name:
        org_slug = data.organisation_name.lower().replace(" ", "-")
        org = Organisation(
            name=data.organisation_name,
            slug=org_slug,
        )
        db.add(org)
        await db.flush()
        org_id = org.id

    # Create user
    user = User(
        email=data.email,
        full_name=data.full_name,
        hashed_password=hash_password(data.password),
        organisation_id=org_id,
        role=UserRole.ORG_ADMIN if org_id else UserRole.MODERATOR,
    )
    db.add(user)
    await db.flush()

    # Create tokens
    access_token = create_access_token(
        subject=user.id,
        extra_claims={"email": user.email, "role": user.role.value},
    )
    refresh_token_str = create_refresh_token(subject=user.id)

    # Store refresh token
    refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token_str,
        expires_at=datetime.utcnow() + timedelta(days=7),
    )
    db.add(refresh_token)

    # Send welcome email (non-blocking)
    try:
        await send_welcome_email(user.email, user.full_name)
    except Exception:
        pass

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token_str,
        user=_user_to_response(user),
    )


@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    # Find user
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    # Create tokens
    access_token = create_access_token(
        subject=user.id,
        extra_claims={"email": user.email, "role": user.role.value},
    )
    refresh_token_str = create_refresh_token(subject=user.id)

    # Store refresh token
    refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token_str,
        expires_at=datetime.utcnow() + timedelta(days=7),
    )
    db.add(refresh_token)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token_str,
        user=_user_to_response(user),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    # Validate refresh token
    payload = decode_token(data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")

    # Check token in database
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == data.refresh_token,
            RefreshToken.is_revoked == False,
        )
    )
    stored_token = result.scalar_one_or_none()
    if not stored_token:
        raise HTTPException(status_code=401, detail="Token revoked or not found")

    # Check expiry
    if stored_token.expires_at < datetime.utcnow():
        await db.delete(stored_token)
        raise HTTPException(status_code=401, detail="Token expired")

    # Revoke old token
    stored_token.is_revoked = True

    # Get user
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    # Create new tokens
    access_token = create_access_token(
        subject=user.id,
        extra_claims={"email": user.email, "role": user.role.value},
    )
    new_refresh_token_str = create_refresh_token(subject=user.id)

    new_refresh_token = RefreshToken(
        user_id=user.id,
        token=new_refresh_token_str,
        expires_at=datetime.utcnow() + timedelta(days=7),
    )
    db.add(new_refresh_token)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token_str,
        user=_user_to_response(user),
    )


@router.post("/forgot-password", status_code=status.HTTP_200_OK)
async def forgot_password(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if user:
        # Create reset token
        reset_token_str = create_password_reset_token()
        reset_token = PasswordResetToken(
            user_id=user.id,
            token=reset_token_str,
            expires_at=datetime.utcnow() + timedelta(hours=1),
        )
        db.add(reset_token)
        await send_password_reset_email(user.email, user.full_name, reset_token_str)

    return {"message": "If the email exists, a password reset link has been sent"}


@router.post("/reset-password", status_code=status.HTTP_200_OK)
async def reset_password(data: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.token == data.token,
            PasswordResetToken.is_used == False,
        )
    )
    reset_token = result.scalar_one_or_none()

    if not reset_token or reset_token.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    # Update password
    result = await db.execute(select(User).where(User.id == reset_token.user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.hashed_password = hash_password(data.new_password)
    reset_token.is_used = True

    # Revoke all refresh tokens
    await db.execute(
        delete(RefreshToken).where(RefreshToken.user_id == user.id)
    )

    return {"message": "Password reset successfully"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return _user_to_response(current_user)


@router.patch("/me", response_model=UserResponse)
async def update_me(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url
    if data.notification_email is not None:
        current_user.notification_email = data.notification_email
    if data.notification_dashboard is not None:
        current_user.notification_dashboard = data.notification_dashboard
    if data.dark_mode is not None:
        current_user.dark_mode = data.dark_mode

    return _user_to_response(current_user)


@router.post("/change-password", status_code=status.HTTP_200_OK)
async def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    current_user.hashed_password = hash_password(data.new_password)

    # Revoke all refresh tokens
    await db.execute(
        delete(RefreshToken).where(RefreshToken.user_id == current_user.id)
    )

    return {"message": "Password changed successfully"}


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db.execute(
        delete(RefreshToken).where(RefreshToken.user_id == current_user.id)
    )
    return {"message": "Logged out successfully"}


@router.get("/google")
async def google_auth_redirect(current_user: User = Depends(get_current_user)):
    """Redirect user to Google OAuth consent screen to authorize Calendar access."""
    if not settings.GOOGLE_CALENDAR_ENABLED:
        raise HTTPException(status_code=400, detail="Google Calendar integration is not enabled")
    try:
        auth_url = build_google_auth_url(state=current_user.id)
        return {"auth_url": auth_url}
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/google/callback")
async def google_auth_callback(
    request: Request,
    code: str,
    state: str,
    db: AsyncSession = Depends(get_db),
):
    """Handle Google OAuth callback and store credentials on the user."""
    if not settings.GOOGLE_CALENDAR_ENABLED:
        raise HTTPException(status_code=400, detail="Google Calendar integration is not enabled")

    try:
        credentials = exchange_code_for_credentials(code, state)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"OAuth exchange failed: {e}")

    user_id = state
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    creds_dict = {
        "token": credentials.token,
        "refresh_token": credentials.refresh_token,
        "token_uri": credentials.token_uri,
        "client_id": credentials.client_id,
        "client_secret": credentials.client_secret,
        "scopes": credentials.scopes,
    }
    user.google_credentials = json.dumps(creds_dict)
    await db.commit()

    # Redirect back to frontend profile/settings page
    return RedirectResponse(url="http://localhost:5173/profile?google_connected=1")


def _user_to_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        organisation_id=user.organisation_id,
        is_active=user.is_active,
        is_verified=user.is_verified,
        avatar_url=user.avatar_url,
        notification_email=user.notification_email,
        notification_dashboard=user.notification_dashboard,
        dark_mode=user.dark_mode,
        created_at=user.created_at.isoformat() if user.created_at else "",
    )
