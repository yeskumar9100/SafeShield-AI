import json
import base64
from utils.gemini_client import get_vision_model, is_configured

CURRENCY_SYSTEM_PROMPT = """You are an expert in Indian currency authentication working for the Reserve Bank of India (RBI).
Analyse the currency note image provided. Return ONLY a valid JSON object with exactly these fields:
{
  "verdict": "<GENUINE | FAKE | UNCERTAIN>",
  "confidence": <float between 0.0 and 1.0>,
  "denomination": "<500 | 2000 | 200 | 100 | 50 | 20 | 10 | unknown>",
  "checks": {
    "security_thread_visible": <true | false | null>,
    "watermark_present": <true | false | null>,
    "see_through_register": <true | false | null>,
    "microprint_readable": <true | false | null>,
    "serial_number_format": "<valid | invalid | unclear>",
    "color_shift_ink": <true | false | null>,
    "intaglio_printing": <true | false | null>,
    "latent_image": <true | false | null>
  },
  "suspicious_features": ["list any anomalies or red flags observed"],
  "recommendation": "<Accept | Reject | Refer to bank>",
  "notes": "<brief explanation of verdict>"
}
Return JSON only. No markdown, no explanation outside the JSON."""

MOCK_GENUINE = {
    "verdict": "GENUINE",
    "confidence": 0.91,
    "denomination": "500",
    "checks": {
        "security_thread_visible": True,
        "watermark_present": True,
        "see_through_register": True,
        "microprint_readable": True,
        "serial_number_format": "valid",
        "color_shift_ink": True,
        "intaglio_printing": True,
        "latent_image": True,
    },
    "suspicious_features": [],
    "recommendation": "Accept",
    "notes": "All major security features detected. Note appears to be genuine ₹500 denomination.",
    "mock_mode": True,
}

MOCK_FAKE = {
    "verdict": "FAKE",
    "confidence": 0.87,
    "denomination": "500",
    "checks": {
        "security_thread_visible": False,
        "watermark_present": False,
        "see_through_register": False,
        "microprint_readable": None,
        "serial_number_format": "invalid",
        "color_shift_ink": False,
        "intaglio_printing": False,
        "latent_image": False,
    },
    "suspicious_features": [
        "Security thread absent or non-magnetic",
        "Watermark unclear or missing",
        "Serial number format does not match RBI standards",
        "Ink does not shift colour at angle",
    ],
    "recommendation": "Reject",
    "notes": "Multiple security features missing. High probability of counterfeit note.",
    "mock_mode": True,
}


def check_currency(image_bytes: bytes, media_type: str = "image/jpeg") -> dict:
    """
    Check a currency note image for authenticity using Gemini Vision.
    Falls back to mock data if Gemini not configured.
    """
    if not is_configured():
        import random
        mock = MOCK_GENUINE.copy() if random.random() > 0.3 else MOCK_FAKE.copy()
        return mock

    model = get_vision_model()
    try:
        import google.generativeai as genai
        image_part = {
            "mime_type": media_type,
            "data": image_bytes,
        }
        response = model.generate_content([
            CURRENCY_SYSTEM_PROMPT,
            image_part,
            "Analyse this Indian currency note for authenticity. Return JSON only."
        ])
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        result = json.loads(text.strip())
        result["mock_mode"] = False
        return result
    except Exception as e:
        mock = MOCK_GENUINE.copy()
        mock["mock_mode"] = True
        mock["error"] = str(e)
        return mock
