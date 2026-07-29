from datetime import datetime
from enum import Enum
from typing import Optional

from beanie import Document, Indexed
from pydantic import EmailStr, Field
from pymongo import IndexModel


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class User(Document):
    email: Indexed(EmailStr, unique=True)
    password_hash: str
    display_name: Optional[str] = None
    phone_number: Optional[str] = None
    photo_url: Optional[str] = None
    role: UserRole = UserRole.USER
    email_verified: bool = False
    is_active: bool = True
    refresh_jtis: list[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"


class Hospital(Document):
    user_email: Indexed(str)
    name: Indexed(str)
    phone_number: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    place_address: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None
    service_type: list[str] = Field(default_factory=list)
    facilities_type: list[str] = Field(default_factory=list)
    hospital_type: Optional[str] = None
    hospital_owner: Optional[str] = None
    hospital_size: Optional[str] = None
    is_approved: bool = False
    hospital_image: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "hospitals"


class Blog(Document):
    blog_title: Indexed(str)
    user_email: Indexed(str)
    blog_author: str
    blog_web_link: Optional[str] = None
    content: Optional[str] = None
    blog_cat: list[str] = Field(default_factory=list)
    blog_pub_date: datetime = Field(default_factory=datetime.utcnow)
    is_approved: bool = False
    blog_image: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "blogs"
        indexes = [
            IndexModel([("blog_pub_date", -1)]),
        ]


class Notification(Document):
    title: Indexed(str)
    content: str
    pub_date: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notifications"
