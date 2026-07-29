from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.documents import UserRole


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


# ---- Auth ----


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    display_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class MessageResponse(BaseModel):
    message: str


class UserOut(ORMModel):
    id: str
    email: EmailStr
    display_name: Optional[str] = None
    phone_number: Optional[str] = None
    photo_url: Optional[str] = None
    role: UserRole
    email_verified: bool
    is_active: bool
    created_at: datetime

    @classmethod
    def from_doc(cls, user) -> "UserOut":
        return cls(
            id=str(user.id),
            email=user.email,
            display_name=user.display_name,
            phone_number=user.phone_number,
            photo_url=user.photo_url,
            role=user.role,
            email_verified=user.email_verified,
            is_active=user.is_active,
            created_at=user.created_at,
        )


class LoginResponse(BaseModel):
    message: str
    user: UserOut
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UpdateProfileRequest(BaseModel):
    display_name: Optional[str] = None
    phone_number: Optional[str] = None
    photo_url: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)


class EmailRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=6)


class VerifyEmailRequest(BaseModel):
    token: str


# ---- Hospitals ----


class HospitalOut(ORMModel):
    id: str
    user_email: str
    name: str
    phone_number: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    place_address: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None
    service_type: list[str] = []
    facilities_type: list[str] = []
    hospital_type: Optional[str] = None
    hospital_owner: Optional[str] = None
    hospital_size: Optional[str] = None
    is_approved: bool
    hospital_image: str = ""
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_doc(cls, doc) -> "HospitalOut":
        return cls(
            id=str(doc.id),
            user_email=doc.user_email,
            name=doc.name,
            phone_number=doc.phone_number,
            email=doc.email,
            website=doc.website,
            place_address=doc.place_address,
            latitude=doc.latitude,
            longitude=doc.longitude,
            service_type=doc.service_type or [],
            facilities_type=doc.facilities_type or [],
            hospital_type=doc.hospital_type,
            hospital_owner=doc.hospital_owner,
            hospital_size=doc.hospital_size,
            is_approved=doc.is_approved,
            hospital_image=doc.hospital_image or "",
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )


class ApproveRequest(BaseModel):
    is_approved: bool


# ---- Blogs ----


class BlogOut(ORMModel):
    id: str
    blog_title: str
    user_email: str
    blog_author: str
    blog_web_link: Optional[str] = None
    content: Optional[str] = None
    blog_cat: list[str] = []
    blog_pub_date: datetime
    is_approved: bool
    blog_image: str = ""
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_doc(cls, doc) -> "BlogOut":
        return cls(
            id=str(doc.id),
            blog_title=doc.blog_title,
            user_email=doc.user_email,
            blog_author=doc.blog_author,
            blog_web_link=doc.blog_web_link,
            content=getattr(doc, "content", None),
            blog_cat=doc.blog_cat or [],
            blog_pub_date=doc.blog_pub_date,
            is_approved=doc.is_approved,
            blog_image=doc.blog_image or "",
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )


# ---- Notifications ----


class NotificationCreate(BaseModel):
    title: str
    content: str
    pub_date: Optional[datetime] = None


class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    pub_date: Optional[datetime] = None


class NotificationOut(ORMModel):
    id: str
    title: str
    content: str
    pub_date: datetime
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_doc(cls, doc) -> "NotificationOut":
        return cls(
            id=str(doc.id),
            title=doc.title,
            content=doc.content,
            pub_date=doc.pub_date,
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )


# ---- Users admin ----


class UpdateUserAdminRequest(BaseModel):
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None


class DashboardStats(BaseModel):
    users: int
    hospitals: int
    pending_hospitals: int
    blogs: int
    pending_blogs: int
    notifications: int
