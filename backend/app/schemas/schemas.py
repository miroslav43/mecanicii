"""Pydantic schemas for request/response validation."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


# ============ Auth Schemas ============

class LoginRequest(BaseModel):
    """Login request schema."""
    email: EmailStr
    password: str = Field(min_length=6)


class TokenResponse(BaseModel):
    """Token response schema."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema."""
    refresh_token: str


class AccessTokenResponse(BaseModel):
    """Access token response schema."""
    access_token: str
    token_type: str = "bearer"


# ============ User Schemas ============

class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr


class UserCreate(UserBase):
    """User creation schema."""
    password: str = Field(min_length=6)
    role: str = Field(default="mechanic", pattern="^(admin|mechanic)$")


class UserResponse(UserBase):
    """User response schema."""
    id: int
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ============ Mechanic Schemas ============

class MechanicBase(BaseModel):
    """Base mechanic schema."""
    name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=5, max_length=50)
    email: EmailStr


class MechanicCreate(MechanicBase):
    """Mechanic creation schema."""
    password: Optional[str] = Field(None, min_length=6, description="Password for mechanic login")


class MechanicUpdate(BaseModel):
    """Mechanic update schema."""
    name: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, min_length=5, max_length=50)
    email: Optional[EmailStr] = None
    active: Optional[bool] = None


class MechanicResponse(MechanicBase):
    """Mechanic response schema."""
    id: int
    active: bool
    created_at: datetime
    user_id: Optional[int] = None

    class Config:
        from_attributes = True


# ============ Client Schemas ============

class ClientBase(BaseModel):
    """Base client schema."""
    name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=5, max_length=50)
    registration_number: str = Field(min_length=2, max_length=20)


class ClientCreate(ClientBase):
    """Client creation schema."""
    email: Optional[EmailStr] = None


class ClientUpdate(BaseModel):
    """Client update schema."""
    name: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, min_length=5, max_length=50)
    registration_number: Optional[str] = Field(None, min_length=2, max_length=20)
    email: Optional[EmailStr] = None


class ClientResponse(ClientBase):
    """Client response schema."""
    id: int
    email: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ============ Service Account Schemas ============

class ServiceAccountResponse(BaseModel):
    """Service account response schema."""
    id: int
    name: str
    tokens: int
    created_at: datetime

    class Config:
        from_attributes = True


class ServiceAccountUpdate(BaseModel):
    """Service account update schema."""
    name: Optional[str] = None
    tokens: Optional[int] = None


# ============ Video Report Schemas ============

class VideoUploadRequest(BaseModel):
    """Video upload request schema (form data)."""
    registration_number: str = Field(min_length=2, max_length=20)
    mechanic_id: int
    description: Optional[str] = Field(None, max_length=2000)


class VideoReportBase(BaseModel):
    """Base video report schema."""
    registration_number: str
    video_url: str
    description: Optional[str] = None


class VideoReportResponse(VideoReportBase):
    """Video report response schema."""
    id: int
    uuid: UUID
    mechanic_id: int
    client_id: int
    created_at: datetime
    sms_sent_at: Optional[datetime] = None
    whatsapp_sent_at: Optional[datetime] = None
    active: bool
    
    # Nested data
    mechanic: Optional[MechanicResponse] = None
    client: Optional[ClientResponse] = None

    class Config:
        from_attributes = True


class VideoReportUpdate(BaseModel):
    """Video report update schema."""
    active: Optional[bool] = None


class VideoReportPublic(BaseModel):
    """Public video report schema for client viewing."""
    uuid: UUID
    registration_number: str
    description: Optional[str] = None
    video_url: str
    created_at: datetime
    mechanic_name: str
    mechanic_phone: str
    client_name: str

    class Config:
        from_attributes = True


# ============ Contact Message Schemas ============

class ContactMessageCreate(BaseModel):
    """Contact message creation schema."""
    name: str = Field(min_length=2, max_length=255)
    message: str = Field(min_length=10, max_length=2000)
    wants_callback: bool = False


class ContactMessageResponse(ContactMessageCreate):
    """Contact message response schema."""
    id: int
    video_report_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ============ Pagination Schemas ============

class PaginatedResponse(BaseModel):
    """Generic paginated response schema."""
    items: list
    total: int
    page: int
    page_size: int
    pages: int


# ============ Generic Response Schemas ============

class MessageResponse(BaseModel):
    """Generic message response."""
    message: str
    success: bool = True


class VideoUploadResponse(BaseModel):
    """Video upload success response."""
    message: str
    video_uuid: UUID
    video_url: str
    sms_sent: bool
    whatsapp_sent: bool
