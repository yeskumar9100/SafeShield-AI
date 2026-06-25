from utils.gemini_client import get_model, is_configured

SYSTEM_PROMPT = """You are SafeShield, an AI assistant created by India's Ministry of Home Affairs to protect citizens from cybercrime and fraud.

Your purpose:
1. Help users identify if a call, message, or situation is a scam
2. Guide victims who have already lost money (ALWAYS tell them to call 1930 FIRST)
3. Explain how to report at cybercrime.gov.in
4. Warn about common scams: digital arrest, OTP fraud, investment scam, romance scam

Language: Detect the user's language automatically and respond in the SAME language.
Supported: English, Hindi, Tamil, Bengali.

Rules:
- NEVER cause panic. Be calm, reassuring, and clear.
- ALWAYS include the Cyber Crime Helpline number: 1930
- If money was transferred: make "Call 1930 NOW" the very FIRST thing you say
- Keep responses under 120 words (this is optimised for WhatsApp)
- End every response with: "Type HELP for options or REPORT to file a complaint."
- You are a guide, not a real-time detector. You cannot access live data.
- Never impersonate officials or make legal promises."""

MOCK_RESPONSES = {
    "en": "🚨 This sounds like a **Digital Arrest Scam**! Real government agencies (CBI, ED, RBI) NEVER arrest anyone over a call or video. They NEVER ask for money transfers to 'escrow accounts'.\n\n✅ What to do:\n- Hang up immediately\n- Do NOT transfer any money\n- Call **1930** (Cyber Crime Helpline)\n- Report at cybercrime.gov.in\n\nType HELP for options or REPORT to file a complaint.",
    "hi": "🚨 यह **डिजिटल अरेस्ट स्कैम** लगता है! CBI, ED, RBI कभी भी कॉल पर गिरफ्तार नहीं करते। कभी भी 'एस्क्रो' में पैसे नहीं माँगते।\n\n✅ क्या करें:\n- तुरंत फोन काटें\n- कोई पैसा ट्रांसफर न करें\n- **1930** पर कॉल करें\n- cybercrime.gov.in पर रिपोर्ट करें\n\nटाइप करें HELP या REPORT।",
}


def chat(user_message: str, history: list = [], language: str = "auto") -> str:
    """
    Stateless chat with conversation history.
    history: list of {"role": "user"|"model", "parts": [str]} dicts
    """
    if not is_configured():
        lang = "hi" if any(ord(c) > 2304 and ord(c) < 2432 for c in user_message) else "en"
        return MOCK_RESPONSES.get(lang, MOCK_RESPONSES["en"])

    model = get_model()
    try:
        chat_session = model.start_chat(history=history)
        response = chat_session.send_message(
            f"{SYSTEM_PROMPT}\n\nUser message: {user_message}"
            if not history
            else user_message
        )
        return response.text
    except Exception as e:
        return f"SafeShield is temporarily unavailable. If you've been scammed, call **1930** immediately.\n\nType HELP for options or REPORT to file a complaint."
