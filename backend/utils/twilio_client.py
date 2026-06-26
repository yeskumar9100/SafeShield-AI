import os
from dotenv import load_dotenv

load_dotenv()

def is_configured() -> bool:
    sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    return bool(sid) and not sid.startswith("AC...")

def send_whatsapp_alert(to: str, message: str) -> bool:
    """Send a WhatsApp alert via Twilio. Returns True if sent, False if not configured."""
    if not is_configured():
        try:
            print(f"[MOCK] WhatsApp alert to {to}: {message}")
        except UnicodeEncodeError:
            print(f"[MOCK] WhatsApp alert to {to}: {message.encode('ascii', errors='replace').decode('ascii')}")
        return False
    try:
        from twilio.rest import Client
        client = Client(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])
        # Ensure 'to' has whatsapp: prefix
        to_formatted = f"whatsapp:{to}" if not to.startswith("whatsapp:") else to
        client.messages.create(
            from_=os.environ["TWILIO_WHATSAPP_NUMBER"],
            to=to_formatted,
            body=message
        )
        return True
    except Exception as e:
        print(f"[Twilio Error] {e}")
        return False

def send_sms_alert(to: str, message: str) -> bool:
    """Send an SMS alert via Twilio. Returns True if sent, False if not configured."""
    if not is_configured():
        try:
            print(f"[MOCK] SMS alert to {to}: {message}")
        except UnicodeEncodeError:
            print(f"[MOCK] SMS alert to {to}: {message.encode('ascii', errors='replace').decode('ascii')}")
        return False
    try:
        from twilio.rest import Client
        client = Client(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])
        client.messages.create(
            from_=os.environ.get("TWILIO_SMS_NUMBER"),
            to=to,
            body=message
        )
        return True
    except Exception as e:
        print(f"[Twilio Error] {e}")
        return False

