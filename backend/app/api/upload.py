"""Video upload API endpoint."""

from datetime import datetime, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.models import Mechanic, Client, VideoReport, ServiceAccount
from app.schemas.schemas import VideoUploadResponse
from app.services.storage import get_storage_service, StorageService
from app.core.messaging import get_messaging_service, MessagingService

router = APIRouter()


async def check_and_deduct_token(db: AsyncSession) -> bool:
    """Check if tokens available and deduct one."""
    result = await db.execute(select(ServiceAccount).limit(1))
    account = result.scalar_one_or_none()
    
    if not account:
        # Create default account with 100 tokens
        account = ServiceAccount(name="Service Auto", tokens=100)
        db.add(account)
        await db.flush()
    
    if account.tokens <= 0:
        return False
    
    account.tokens -= 1
    return True


@router.post("/video", response_model=VideoUploadResponse)
async def upload_video(
    mechanic_id: int = Form(...),
    registration_number: str = Form(...),
    description: Optional[str] = Form(None),
    video: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    storage: StorageService = Depends(get_storage_service),
    messaging: MessagingService = Depends(get_messaging_service)
):
    """
    Upload a video report and send notification to client.
    
    This endpoint is used by mechanics to upload vehicle inspection videos.
    The client must already exist with the given registration number.
    
    After upload:
    1. Check tokens available
    2. Find client by registration number
    3. Video is saved to storage
    4. VideoReport record is created with unique UUID
    5. SMS and WhatsApp notifications are sent to client
    6. Token is deducted
    
    Args:
        mechanic_id: ID of the mechanic uploading the video
        registration_number: Vehicle registration number (must match existing client)
        description: Optional problem description
        video: The video file to upload (.mp4, .mov, .avi, .webm)
        
    Returns:
        VideoUploadResponse with video UUID and notification status
    """
    # Validate mechanic exists and is active
    mechanic_result = await db.execute(
        select(Mechanic).where(
            Mechanic.id == mechanic_id,
            Mechanic.active == True
        )
    )
    mechanic = mechanic_result.scalar_one_or_none()
    
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mecanicul nu a fost găsit sau este inactiv"
        )
    
    # Check tokens
    has_tokens = await check_and_deduct_token(db)
    if not has_tokens:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Nu mai aveți tokeni disponibili. Contactați administratorul."
        )
    
    # Normalize registration number (uppercase, no spaces)
    registration_number = registration_number.upper().replace(" ", "")
    
    # Find client by registration number
    client_result = await db.execute(
        select(Client).where(Client.registration_number == registration_number)
    )
    client = client_result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Nu există niciun client cu numărul de înmatriculare {registration_number}. Clientul trebuie creat mai întâi din panoul de administrare."
        )
    
    # Generate unique video filename and UUID
    video_uuid = uuid.uuid4()
    
    # Save video file
    try:
        saved_path = await storage.save_video(video)
        video_url = storage.get_video_url(saved_path)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Eroare la salvarea video-ului: {str(e)}"
        )
    
    # Create video report record
    video_report = VideoReport(
        uuid=video_uuid,
        registration_number=registration_number,
        description=description,
        video_url=video_url,
        mechanic_id=mechanic.id,
        client_id=client.id
    )
    db.add(video_report)
    
    # Commit to get the video report ID
    await db.commit()
    await db.refresh(video_report)
    
    # Send notifications to client
    notification_result = await messaging.send_video_link(
        client_phone=client.phone,
        video_uuid=str(video_uuid),
        registration_number=registration_number
    )
    
    # Update notification timestamps
    if notification_result["sms_sent"]:
        video_report.sms_sent_at = datetime.now(timezone.utc)
    
    if notification_result["whatsapp_sent"]:
        video_report.whatsapp_sent_at = datetime.now(timezone.utc)
    
    await db.commit()
    
    return VideoUploadResponse(
        message="Video încărcat cu succes",
        video_uuid=video_uuid,
        video_url=video_url,
        sms_sent=notification_result["sms_sent"],
        whatsapp_sent=notification_result["whatsapp_sent"]
    )


@router.get("/mechanic/{mechanic_id}")
async def get_mechanic_upload_info(
    mechanic_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get mechanic info for the upload page.
    
    This endpoint is public - it's used by the upload page to display
    mechanic information before video upload.
    """
    result = await db.execute(
        select(Mechanic).where(
            Mechanic.id == mechanic_id,
            Mechanic.active == True
        )
    )
    mechanic = result.scalar_one_or_none()
    
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found or inactive"
        )
    
    return {
        "id": mechanic.id,
        "name": mechanic.name,
        "active": mechanic.active
    }
