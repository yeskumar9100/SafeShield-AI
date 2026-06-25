import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

_model = None
_vision_model = None

def _configure():
    api_key = os.getenv("GOOGLE_GEMINI_API_KEY")
    if api_key and not api_key.startswith("AIza..."):
        genai.configure(api_key=api_key)
        return True
    return False

def get_model(model_name: str = "gemini-2.0-flash"):
    """Return a configured GenerativeModel instance."""
    global _model
    if _model is None:
        if _configure():
            _model = genai.GenerativeModel(model_name)
    return _model

def get_vision_model():
    """Return a vision-capable model instance (gemini-2.0-flash supports vision natively)."""
    global _vision_model
    if _vision_model is None:
        if _configure():
            _vision_model = genai.GenerativeModel("gemini-2.0-flash")
    return _vision_model

def is_configured() -> bool:
    key = os.getenv("GOOGLE_GEMINI_API_KEY", "")
    return bool(key) and not key.startswith("AIza...")
