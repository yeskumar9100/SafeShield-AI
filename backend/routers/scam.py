from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from agents.scam_detector import analyse_call, should_alert
from utils.twilio_client import send_whatsapp_alert

router = APIRouter(prefix="/api/scam", tags=["Scam Detection"])


class CallRequest(BaseModel):
    transcript: str
    phone_number: str
    metadata: dict = {}


class TranscriptOnly(BaseModel):
    transcript: str
    metadata: dict = {}


@router.post("/analyse")
async def analyse_scam_call(req: CallRequest):
    """Analyse a call transcript for scam signals. Fires WhatsApp alert if score >= 75."""
    result = analyse_call(req.transcript, req.metadata)

    if should_alert(result):
        sent = send_whatsapp_alert(
            to=req.phone_number,
            message=(
                f"⚠️ SafeShield WARNING: This call matches a known DIGITAL ARREST SCAM "
                f"(risk score: {result['overall_score']}/100). "
                f"DO NOT transfer any money. "
                f"Call Cyber Crime Helpline: 1930 immediately."
            )
        )
        result["alert_sent"] = sent
    else:
        result["alert_sent"] = False

    return result


@router.post("/quick-check")
async def quick_check(req: TranscriptOnly):
    """Quick check without phone number — no alert sent."""
    result = analyse_call(req.transcript, req.metadata)
    result["alert_sent"] = False
    return result
