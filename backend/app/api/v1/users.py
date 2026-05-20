from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.core.deps import get_current_user, require_role
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.schemas.auth import UserResponse
from app.schemas.common import PaginatedResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=PaginatedResponse)
async def list_users(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(require_role(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    query = select(User)
    count_query = select(func.count(User.id))

    if current_user.role == UserRole.ORG_ADMIN and current_user.organisation_id:
        query = query.where(User.organisation_id == current_user.organisation_id)
        count_query = count_query.where(User.organisation_id == current_user.organisation_id)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.order_by(User.created_at.desc()).offset(offset).limit(page_size)
    result = await db.execute(query)
    users = result.scalars().all()

    items = [{
        "id": u.id, "email": u.email, "full_name": u.full_name,
        "role": u.role.value, "organisation_id": u.organisation_id,
        "is_active": u.is_active, "is_verified": u.is_verified,
        "created_at": u.created_at.isoformat() if u.created_at else "",
    } for u in users]

    return PaginatedResponse(
        items=items, total=total, page=page, page_size=page_size,
        total_pages=max(1, (total + page_size - 1) // page_size),
    )


@router.get("/{user_id}")
async def get_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user.id, "email": user.email, "full_name": user.full_name,
        "role": user.role.value, "organisation_id": user.organisation_id,
        "is_active": user.is_active, "is_verified": user.is_verified,
        "created_at": user.created_at.isoformat() if user.created_at else "",
    }


@router.patch("/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: str,
    current_user: User = Depends(require_role(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}"}
