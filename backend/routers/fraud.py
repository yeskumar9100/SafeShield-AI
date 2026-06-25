from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from agents.fraud_graph import ingest_complaint, get_full_graph, find_fraud_ring

router = APIRouter(prefix="/api/fraud", tags=["Fraud Graph"])


class ComplaintRequest(BaseModel):
    complaint_text: str
    complaint_id: Optional[str] = None


class PhoneLookupRequest(BaseModel):
    phone_number: str


@router.post("/report")
async def report_fraud(req: ComplaintRequest):
    """
    Submit a fraud complaint. Extracts entities via Gemini and writes to the fraud graph.
    Returns the extracted entities and assigned complaint ID.
    """
    result = ingest_complaint(req.complaint_text, req.complaint_id)
    return result


@router.get("/graph")
async def get_graph():
    """Return the full fraud network graph (nodes + edges) for visualisation."""
    return get_full_graph()


@router.post("/ring")
async def find_ring(req: PhoneLookupRequest):
    """
    Given a phone number, traverse the fraud graph to find all connected victims,
    total money lost, and linked bank accounts.
    """
    return find_fraud_ring(req.phone_number)
