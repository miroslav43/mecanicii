"""Public video API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import VideoReport, ContactMessage
from app.schemas.schemas import (
    VideoReportPublic,
    ContactMessageCreate,
    ContactMessageResponse,
    MessageResponse
)

router = APIRouter()


@router.get("/{video_uuid}", response_model=VideoReportPublic)
async def get_video_report(
    video_uuid: UUID,
    db: AsyncSession = Depends(get_db)
):
    """
    Get a video report by its public UUID.
    
    This is the main endpoint for clients to view their video reports.
    The UUID is unguessable, providing security through obscurity.
    
    Args:
        video_uuid: The unique identifier for the video report
        
    Returns:
        VideoReportPublic with video URL and mechanic info
    """
    result = await db.execute(
        select(VideoReport)
        .where(VideoReport.uuid == video_uuid)
        .options(
            selectinload(VideoReport.mechanic),
            selectinload(VideoReport.client)
        )
    )
    video_report = result.scalar_one_or_none()
    
    if not video_report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video report not found"
        )
    
    if not video_report.active:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This video link has been deactivated"
        )
    
    return VideoReportPublic(
        uuid=video_report.uuid,
        registration_number=video_report.registration_number,
        description=video_report.description,
        video_url=video_report.video_url,
        created_at=video_report.created_at,
        mechanic_name=video_report.mechanic.name,
        mechanic_phone=video_report.mechanic.phone,
        client_name=video_report.client.name if video_report.client else "Client"
    )


@router.post("/{video_uuid}/contact", response_model=ContactMessageResponse)
async def submit_contact_message(
    video_uuid: UUID,
    message: ContactMessageCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Submit a contact message for a video report.
    
    Clients can use this to send messages back to the service,
    including a request to be called back.
    
    Args:
        video_uuid: The video report UUID
        message: The contact message details
        
    Returns:
        ContactMessageResponse with the created message
    """
    # Find the video report
    result = await db.execute(
        select(VideoReport).where(VideoReport.uuid == video_uuid)
    )
    video_report = result.scalar_one_or_none()
    
    if not video_report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video report not found"
        )
    
    if not video_report.active:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This video link has been deactivated"
        )
    
    # Create contact message
    contact_message = ContactMessage(
        video_report_id=video_report.id,
        name=message.name,
        message=message.message,
        wants_callback=message.wants_callback
    )
    
    db.add(contact_message)
    await db.commit()
    await db.refresh(contact_message)
    
    return contact_message


@router.get("/{video_uuid}/messages", response_model=list[ContactMessageResponse])
async def get_video_messages(
    video_uuid: UUID,
    db: AsyncSession = Depends(get_db)
):
    """
    Get all contact messages for a video report.
    
    This is mainly for admin/mechanic review.
    
    Args:
        video_uuid: The video report UUID
        
    Returns:
        List of contact messages
    """
    result = await db.execute(
        select(VideoReport)
        .where(VideoReport.uuid == video_uuid)
        .options(selectinload(VideoReport.contact_messages))
    )
    video_report = result.scalar_one_or_none()
    
    if not video_report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video report not found"
        )
    
    return video_report.contact_messages
