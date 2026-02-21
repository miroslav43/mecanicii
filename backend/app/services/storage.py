"""Storage service for video file management."""

import os
import uuid
import aiofiles
from pathlib import Path
from typing import Optional

from fastapi import UploadFile, HTTPException, status

from app.core.config import get_settings

settings = get_settings()


class StorageService:
    """Service for handling video file storage.
    
    Designed to be easily replaceable with cloud storage (S3, R2, etc.)
    """
    
    def __init__(self):
        self.upload_dir = Path(settings.UPLOAD_DIR)
        self.max_size_bytes = settings.MAX_VIDEO_SIZE_MB * 1024 * 1024
        self.allowed_extensions = {'.mp4', '.mov', '.avi', '.webm'}
        self.allowed_mime_types = {
            'video/mp4',
            'video/quicktime',
            'video/x-msvideo',
            'video/webm'
        }
    
    async def save_video(self, file: UploadFile, filename: Optional[str] = None) -> str:
        """
        Save an uploaded video file.
        
        Args:
            file: The uploaded file
            filename: Optional custom filename (will generate UUID if not provided)
            
        Returns:
            The relative path to the saved file
            
        Raises:
            HTTPException: If validation fails
        """
        # Validate file extension
        original_extension = Path(file.filename).suffix.lower()
        if original_extension not in self.allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type. Allowed: {', '.join(self.allowed_extensions)}"
            )
        
        # Validate MIME type
        if file.content_type and file.content_type not in self.allowed_mime_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid MIME type: {file.content_type}"
            )
        
        # Generate unique filename if not provided
        if not filename:
            filename = f"{uuid.uuid4()}{original_extension}"
        
        # Ensure upload directory exists
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        
        file_path = self.upload_dir / filename
        
        # Read and validate file size
        content = await file.read()
        
        if len(content) > self.max_size_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Maximum size: {settings.MAX_VIDEO_SIZE_MB}MB"
            )
        
        # Additional MIME type validation by checking file header
        if not self._validate_video_header(content):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid video file format"
            )
        
        # Save the file
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(content)
        
        return str(file_path)
    
    def _validate_video_header(self, content: bytes) -> bool:
        """Validate video file by checking magic bytes."""
        if len(content) < 12:
            return False
        
        # MP4/MOV (ftyp box)
        if content[4:8] == b'ftyp':
            return True
        
        # AVI (RIFF header)
        if content[:4] == b'RIFF' and content[8:12] == b'AVI ':
            return True
        
        # WebM (EBML header)
        if content[:4] == b'\x1a\x45\xdf\xa3':
            return True
        
        return False
    
    def get_video_url(self, filename: str) -> str:
        """
        Get the URL for a stored video.
        
        Args:
            filename: The stored filename
            
        Returns:
            The URL to access the video
        """
        # For local storage, return relative path
        # For cloud storage, this would return the CDN URL
        return f"/uploads/videos/{Path(filename).name}"
    
    async def delete_video(self, filename: str) -> bool:
        """
        Delete a stored video file.
        
        Args:
            filename: The filename to delete
            
        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            file_path = self.upload_dir / Path(filename).name
            if file_path.exists():
                os.remove(file_path)
                return True
            return False
        except Exception:
            return False
    
    def video_exists(self, filename: str) -> bool:
        """Check if a video file exists."""
        file_path = self.upload_dir / Path(filename).name
        return file_path.exists()


# Singleton instance
storage_service = StorageService()


def get_storage_service() -> StorageService:
    """Get the storage service instance."""
    return storage_service
