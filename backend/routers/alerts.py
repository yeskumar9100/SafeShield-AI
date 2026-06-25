from fastapi import APIRouter
from pydantic import BaseModel
from utils.twilio_client import send_whatsapp_alert, send_sms_alert

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


class AlertRequest(BaseModel):
    to: str
    message: str
    channel: str = "whatsapp"  # "whatsapp" or "sms"


@router.post("/send")
async def send_alert(req: AlertRequest):
    """Manually trigger a WhatsApp or SMS alert to a phone number."""
    if req.channel == "sms":
        sent = send_sms_alert(req.to, req.message)
    else:
        sent = send_whatsapp_alert(req.to, req.message)

    return {
        "sent": sent,
        "channel": req.channel,
        "to": req.to,
        "mock_mode": not sent,
    }
