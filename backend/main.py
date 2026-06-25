from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import scam, currency, fraud, alerts, chatbot

app = FastAPI(
    title="SafeShield AI",
    description="AI-powered platform for defeating digital arrest scams, counterfeit currency, and fraud networks — ET AI Hackathon 2026",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scam.router)
app.include_router(currency.router)
app.include_router(fraud.router)
app.include_router(alerts.router)
app.include_router(chatbot.router)


@app.get("/", tags=["Health"])
def root():
    from utils.gemini_client import is_configured as gemini_ok
    from utils.neo4j_client import is_configured as neo4j_ok
    from utils.twilio_client import is_configured as twilio_ok
    return {
        "status": "SafeShield AI is running ✅",
        "version": "1.0.0",
        "services": {
            "gemini": "connected" if gemini_ok() else "mock mode",
            "neo4j": "connected" if neo4j_ok() else "in-memory fallback",
            "twilio": "connected" if twilio_ok() else "mock mode",
        },
    }


@app.get("/api/stats", tags=["Dashboard"])
def get_stats():
    """Return live statistics for the dashboard counters."""
    from utils.neo4j_client import get_memory_graph
    graph = get_memory_graph()
    victim_count = len(graph["victims"])
    total_loss = sum((v.get("amount_lost") or 0) for v in graph["victims"].values())

    # Simulated / accumulated stats for demo
    return {
        "scams_detected_today": max(47 + victim_count * 3, victim_count),
        "money_protected_inr": max(28_50_000 + total_loss * 2, total_loss),
        "fraud_rings_identified": max(12, len(graph["phone_numbers"])),
        "fake_currency_caught": 34,
        "complaints_filed": max(1_14_000, victim_count * 10),
        "helpline_calls": 9_42_000,
    }
