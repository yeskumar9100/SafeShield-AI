from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from agents.citizen_shield import chat

router = APIRouter(prefix="/api/chat", tags=["Citizen Chatbot"])


class ChatMessage(BaseModel):
    role: str   # "user" or "model"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    language: Optional[str] = "auto"


@router.post("")
async def citizen_chat(req: ChatRequest):
    """
    Stateless chat endpoint for the Citizen Fraud Shield chatbot.
    Pass full conversation history each request for context.
    """
    # Convert history to Gemini format
    gemini_history = [
        {"role": msg.role, "parts": [msg.content]}
        for msg in req.history
    ]
    reply = chat(req.message, history=gemini_history, language=req.language)
    return {"reply": reply, "role": "model"}
