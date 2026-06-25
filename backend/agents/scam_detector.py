import json
import random
from utils.gemini_client import get_model, is_configured

SCAM_SIGNALS = [
    "spoofed_number",
    "voip_routing",
    "authority_claim",
    "threat_language",
    "isolation_demand",
    "payment_demand",
]

SYSTEM_PROMPT = """You are a scam detection AI for India's Ministry of Home Affairs (MHA).
Analyse the call transcript and metadata below. Return ONLY a valid JSON object with exactly these fields:
{
  "overall_score": <integer 0-100, where 100 = definite scam>,
  "signals": {
    "spoofed_number": <integer 0-100>,
    "voip_routing": <integer 0-100>,
    "authority_claim": <integer 0-100>,
    "threat_language": <integer 0-100>,
    "isolation_demand": <integer 0-100>,
    "payment_demand": <integer 0-100>
  },
  "scam_type": "<digital_arrest | investment | otp | romance | other | unknown>",
  "confidence": "<high | medium | low>",
  "key_phrases": ["phrase1", "phrase2", "phrase3"],
  "recommended_action": "<block_call | alert_victim | monitor | clear>",
  "summary": "<one sentence explanation of your verdict>"
}
Do NOT include any text, markdown, or explanation outside the JSON object."""

MOCK_RESPONSES = [
    {
        "overall_score": 94,
        "signals": {
            "spoofed_number": 85,
            "voip_routing": 90,
            "authority_claim": 98,
            "threat_language": 95,
            "isolation_demand": 92,
            "payment_demand": 88,
        },
        "scam_type": "digital_arrest",
        "confidence": "high",
        "key_phrases": ["CBI officer", "money laundering", "digital arrest", "RBI escrow account", "don't tell family"],
        "recommended_action": "alert_victim",
        "summary": "High-confidence digital arrest scam: caller impersonates CBI officer, threatens PMLA action, and demands money transfer to fake escrow account.",
    },
    {
        "overall_score": 72,
        "signals": {
            "spoofed_number": 60,
            "voip_routing": 70,
            "authority_claim": 80,
            "threat_language": 75,
            "isolation_demand": 55,
            "payment_demand": 78,
        },
        "scam_type": "otp",
        "confidence": "medium",
        "key_phrases": ["OTP", "bank verification", "account blocked"],
        "recommended_action": "monitor",
        "summary": "Medium-risk call showing OTP fraud indicators; caller claims to be bank official requesting one-time password.",
    },
]


def analyse_call(transcript: str, metadata: dict = {}) -> dict:
    """
    Analyse a call transcript for scam signals using Gemini.
    Falls back to realistic mock data if Gemini is not configured.
    """
    if not is_configured():
        # Return mock data with slight randomisation for demo realism
        mock = random.choice(MOCK_RESPONSES).copy()
        mock["mock_mode"] = True
        return mock

    model = get_model()
    prompt = f"""{SYSTEM_PROMPT}

CALL METADATA:
{json.dumps(metadata, indent=2)}

CALL TRANSCRIPT:
{transcript}

Analyse for digital arrest and cybercrime scam patterns. Return JSON only."""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        # Strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        result = json.loads(text.strip())
        result["mock_mode"] = False
        return result
    except Exception as e:
        mock = MOCK_RESPONSES[0].copy()
        mock["mock_mode"] = True
        mock["error"] = str(e)
        return mock


def should_alert(result: dict) -> bool:
    return result.get("overall_score", 0) >= 75
