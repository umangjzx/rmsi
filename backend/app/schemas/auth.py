from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from app.models.user import UserRole


class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    organisation_name: Optional[str] = Field(default=None, max_length=255)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    organisation_id: Optional[str] = None
    is_active: bool
    is_verified: bool
    avatar_url: Optional[str] = None
    notification_email: bool
    notification_dashboard: bool
    dark_mode: bool
    created_at: str

    class Config:
        from_attributes = True
        json_encoders = {
            UserRole: lambda v: v.value,
        }


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    avatar_url: Optional[str] = None
    notification_email: Optional[bool] = None
    notification_dashboard: Optional[bool] = None
    dark_mode: Optional[bool] = None
