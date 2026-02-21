"""Messaging service for SMS and WhatsApp notifications via Twilio."""

import re
import logging
from typing import Optional
from dataclasses import dataclass

from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException

from app.core.config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)


@dataclass
class MessageResult:
    """Result of a message send operation."""
    success: bool
    message_sid: Optional[str] = None
    error: Optional[str] = None


class MessagingService:
    """Service for sending SMS and WhatsApp messages via Twilio."""
    
    def __init__(self):
        self.account_sid = settings.TWILIO_ACCOUNT_SID
        self.auth_token = settings.TWILIO_AUTH_TOKEN
        self.phone_number = settings.TWILIO_PHONE_NUMBER
        self.whatsapp_number = settings.TWILIO_WHATSAPP_NUMBER
        self.frontend_url = settings.FRONTEND_URL
        
        self._client: Optional[Client] = None
    
    @property
    def client(self) -> Optional[Client]:
        """Lazy initialization of Twilio client."""
        if self._client is None and self.account_sid and self.auth_token:
            self._client = Client(self.account_sid, self.auth_token)
        return self._client
    
    @property
    def is_configured(self) -> bool:
        """Check if Twilio is properly configured."""
        return bool(self.account_sid and self.auth_token and self.phone_number)
    
    def format_phone_number(self, phone: str) -> str:
        """
        Format phone number to E.164 format.
        
        Args:
            phone: Phone number in various formats
            
        Returns:
            Phone number in E.164 format (e.g., +40721234567)
        """
        # Remove all non-digit characters except +
        cleaned = re.sub(r'[^\d+]', '', phone)
        
        # If it starts with 0, assume Romanian number
        if cleaned.startswith('0') and not cleaned.startswith('00'):
            cleaned = '+40' + cleaned[1:]
        
        # If it starts with 40, add +
        elif cleaned.startswith('40') and not cleaned.startswith('+'):
            cleaned = '+' + cleaned
        
        # If no + prefix and doesn't look like an international number
        elif not cleaned.startswith('+'):
            # Assume Romanian number
            if len(cleaned) == 10:
                cleaned = '+40' + cleaned[1:] if cleaned.startswith('0') else '+40' + cleaned
            else:
                cleaned = '+' + cleaned
        
        return cleaned
    
    def build_video_message(self, registration_number: str, video_uuid: str) -> str:
        """
        Build the message content for video notification.
        
        Args:
            registration_number: Vehicle registration number
            video_uuid: UUID of the video report
            
        Returns:
            Formatted message string
        """
        video_url = f"{self.frontend_url}/video/{video_uuid}"
        
        return f"""Service Auto - Control vehicul {registration_number}

Am finalizat verificarea vehiculului dumneavoastră.
Vizualizați raportul video aici: {video_url}

Echipa Service Auto"""
    
    async def send_sms(self, to: str, message: str) -> MessageResult:
        """
        Send an SMS message.
        
        Args:
            to: Recipient phone number
            message: Message content
            
        Returns:
            MessageResult with success status
        """
        if not self.is_configured:
            logger.warning("Twilio not configured - SMS not sent")
            return MessageResult(success=False, error="Twilio not configured")
        
        try:
            formatted_to = self.format_phone_number(to)
            
            result = self.client.messages.create(
                body=message,
                from_=self.phone_number,
                to=formatted_to
            )
            
            logger.info(f"SMS sent successfully to {formatted_to}, SID: {result.sid}")
            return MessageResult(success=True, message_sid=result.sid)
            
        except TwilioRestException as e:
            logger.error(f"Twilio SMS error: {e}")
            return MessageResult(success=False, error=str(e))
        except Exception as e:
            logger.error(f"SMS send error: {e}")
            return MessageResult(success=False, error=str(e))
    
    async def send_whatsapp(self, to: str, message: str) -> MessageResult:
        """
        Send a WhatsApp message.
        
        Args:
            to: Recipient phone number
            message: Message content
            
        Returns:
            MessageResult with success status
        """
        if not self.is_configured or not self.whatsapp_number:
            logger.warning("Twilio WhatsApp not configured - message not sent")
            return MessageResult(success=False, error="WhatsApp not configured")
        
        try:
            formatted_to = self.format_phone_number(to)
            
            # WhatsApp numbers need 'whatsapp:' prefix
            result = self.client.messages.create(
                body=message,
                from_=f"whatsapp:{self.whatsapp_number}",
                to=f"whatsapp:{formatted_to}"
            )
            
            logger.info(f"WhatsApp sent successfully to {formatted_to}, SID: {result.sid}")
            return MessageResult(success=True, message_sid=result.sid)
            
        except TwilioRestException as e:
            logger.error(f"Twilio WhatsApp error: {e}")
            return MessageResult(success=False, error=str(e))
        except Exception as e:
            logger.error(f"WhatsApp send error: {e}")
            return MessageResult(success=False, error=str(e))
    
    async def send_video_link(
        self,
        client_phone: str,
        video_uuid: str,
        registration_number: str
    ) -> dict:
        """
        Send video link to client via both SMS and WhatsApp.
        
        Args:
            client_phone: Client's phone number
            video_uuid: UUID of the video report
            registration_number: Vehicle registration number
            
        Returns:
            Dict with sms_sent and whatsapp_sent status
        """
        message = self.build_video_message(registration_number, video_uuid)
        
        # Send both SMS and WhatsApp
        sms_result = await self.send_sms(client_phone, message)
        whatsapp_result = await self.send_whatsapp(client_phone, message)
        
        # If WhatsApp fails, SMS is already sent as primary
        # Log the combined result
        logger.info(
            f"Video link sent for {registration_number}: "
            f"SMS={sms_result.success}, WhatsApp={whatsapp_result.success}"
        )
        
        return {
            "sms_sent": sms_result.success,
            "sms_error": sms_result.error,
            "whatsapp_sent": whatsapp_result.success,
            "whatsapp_error": whatsapp_result.error
        }


# Singleton instance
messaging_service = MessagingService()


def get_messaging_service() -> MessagingService:
    """Get the messaging service instance."""
    return messaging_service
