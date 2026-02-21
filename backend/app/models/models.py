"""SQLAlchemy database models."""

import uuid as uuid_module
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class User(Base):
    """User model for admin and mechanic authentication."""
    
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False, default="mechanic")  # admin, mechanic
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship to mechanic profile
    mechanic: Mapped[Optional["Mechanic"]] = relationship("Mechanic", back_populates="user", uselist=False)


class Mechanic(Base):
    """Mechanic profile model."""
    
    __tablename__ = "mechanics"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True, unique=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(50), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user: Mapped[Optional["User"]] = relationship("User", back_populates="mechanic")
    video_reports: Mapped[list["VideoReport"]] = relationship("VideoReport", back_populates="mechanic")


class Client(Base):
    """Client model - customers who receive video reports."""
    
    __tablename__ = "clients"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    registration_number: Mapped[str] = mapped_column(String(20), nullable=False, unique=True, index=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    video_reports: Mapped[list["VideoReport"]] = relationship("VideoReport", back_populates="client")


class ServiceAccount(Base):
    """Service account for token management."""
    
    __tablename__ = "service_accounts"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, default="Service Auto")
    tokens: Mapped[int] = mapped_column(default=100)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class VideoReport(Base):
    """Video report model - stores video verification records."""
    
    __tablename__ = "video_reports"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    uuid: Mapped[uuid_module.UUID] = mapped_column(UUID(as_uuid=True), unique=True, nullable=False, default=uuid_module.uuid4, index=True)
    registration_number: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    video_url: Mapped[str] = mapped_column(String(500), nullable=False)
    mechanic_id: Mapped[int] = mapped_column(ForeignKey("mechanics.id"), nullable=False)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    sms_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    whatsapp_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Relationships
    mechanic: Mapped["Mechanic"] = relationship("Mechanic", back_populates="video_reports")
    client: Mapped["Client"] = relationship("Client", back_populates="video_reports")
    contact_messages: Mapped[list["ContactMessage"]] = relationship("ContactMessage", back_populates="video_report")


class ContactMessage(Base):
    """Contact message model - messages from clients via video page."""
    
    __tablename__ = "contact_messages"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    video_report_id: Mapped[int] = mapped_column(ForeignKey("video_reports.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    wants_callback: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    video_report: Mapped["VideoReport"] = relationship("VideoReport", back_populates="contact_messages")
