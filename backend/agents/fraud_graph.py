import json
import uuid
from utils.gemini_client import get_model, is_configured
from utils.neo4j_client import (
    get_driver, is_configured as neo4j_configured,
    add_to_memory_graph, get_graph_data, get_memory_graph
)

ENTITY_EXTRACT_PROMPT = """You are a financial crime analyst for India's I4C (Indian Cyber Crime Coordination Centre).
Extract entities from this cybercrime complaint. Return ONLY a valid JSON object:
{
  "victim_id": "<use phone number or complaint ID as identifier>",
  "fraud_type": "<digital_arrest | investment | otp | romance | lottery | other>",
  "amount_lost_inr": <number or null>,
  "entities": {
    "phone_numbers": ["list of phone numbers mentioned"],
    "bank_accounts": ["list of bank account numbers"],
    "upi_ids": ["list of UPI IDs like xyz@paytm"],
    "websites": ["list of URLs or domain names"],
    "device_ids": ["IMEI or device IDs if mentioned"]
  },
  "scammer_profile": {
    "impersonated_agency": "<CBI | ED | RBI | Customs | Police | TRAI | other | none>",
    "contact_method": "<phone | whatsapp | video_call | email | sms>",
    "modus_operandi": "<brief description of how the scam was carried out>"
  },
  "location": "<city or state of victim, or unknown>"
}
Return JSON only. No markdown or explanation outside the JSON."""

MOCK_ENTITIES = [
    {
        "victim_id": "+919876543210",
        "fraud_type": "digital_arrest",
        "amount_lost_inr": 250000,
        "entities": {
            "phone_numbers": ["+911234567890", "+917890123456"],
            "bank_accounts": ["SBIN0001234/98765432101234"],
            "upi_ids": ["fraudster@paytm"],
            "websites": ["fake-cbi-india.com"],
            "device_ids": [],
        },
        "scammer_profile": {
            "impersonated_agency": "CBI",
            "contact_method": "video_call",
            "modus_operandi": "Caller posed as CBI officer, accused victim of money laundering, demanded transfer to fake RBI escrow account",
        },
        "location": "Mumbai, Maharashtra",
    }
]


def extract_entities(complaint_text: str, complaint_id: str) -> dict:
    """Extract structured entities from a fraud complaint using Gemini."""
    if not is_configured():
        import random, copy
        mock = copy.deepcopy(random.choice(MOCK_ENTITIES))
        mock["victim_id"] = complaint_id
        mock["mock_mode"] = True
        return mock

    model = get_model()
    prompt = f"""{ENTITY_EXTRACT_PROMPT}

Complaint ID: {complaint_id}

{complaint_text}"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        result = json.loads(text.strip())
        result["mock_mode"] = False
        return result
    except Exception as e:
        import copy
        mock = copy.deepcopy(MOCK_ENTITIES[0])
        mock["victim_id"] = complaint_id
        mock["mock_mode"] = True
        mock["error"] = str(e)
        return mock


def ingest_complaint(complaint_text: str, complaint_id: str = None) -> dict:
    """Extract entities and write to Neo4j (or in-memory fallback)."""
    if not complaint_id:
        complaint_id = str(uuid.uuid4())[:8]

    entities = extract_entities(complaint_text, complaint_id)

    driver = get_driver()
    if driver:
        # Write to Neo4j
        with driver.session() as session:
            session.run("""
                MERGE (v:Victim {id: $victim_id})
                SET v.fraud_type = $fraud_type,
                    v.amount_lost = $amount,
                    v.complaint_id = $cid,
                    v.location = $location
            """, victim_id=entities["victim_id"],
                 fraud_type=entities["fraud_type"],
                 amount=entities["amount_lost_inr"],
                 cid=complaint_id,
                 location=entities["location"])

            for phone in entities["entities"]["phone_numbers"]:
                session.run("""
                    MERGE (p:PhoneNumber {number: $phone})
                    MERGE (v:Victim {id: $victim_id})
                    MERGE (v)-[:CONTACTED_BY]->(p)
                """, phone=phone, victim_id=entities["victim_id"])

            for acc in entities["entities"]["bank_accounts"]:
                session.run("""
                    MERGE (b:BankAccount {number: $acc})
                    MERGE (v:Victim {id: $victim_id})
                    MERGE (v)-[:TRANSFERRED_TO]->(b)
                """, acc=acc, victim_id=entities["victim_id"])
    else:
        # In-memory fallback
        add_to_memory_graph(entities, complaint_id)

    return {"complaint_id": complaint_id, "entities": entities}


def get_full_graph() -> dict:
    """Return all graph nodes and edges."""
    driver = get_driver()
    if driver:
        with driver.session() as session:
            nodes = []
            edges = []
            result = session.run("MATCH (n) RETURN n, labels(n) as labels LIMIT 200")
            for record in result:
                node = dict(record["n"])
                node["type"] = record["labels"][0] if record["labels"] else "Unknown"
                node["id"] = node.get("id") or node.get("number") or node.get("number", "")
                nodes.append(node)
            rel_result = session.run(
                "MATCH (a)-[r]->(b) RETURN a, type(r) as rel_type, b LIMIT 500"
            )
            for record in rel_result:
                a = dict(record["a"])
                b = dict(record["b"])
                edges.append({
                    "source": a.get("id") or a.get("number", ""),
                    "target": b.get("id") or b.get("number", ""),
                    "type": record["rel_type"]
                })
            return {"nodes": nodes, "edges": edges}
    else:
        return get_graph_data()


def find_fraud_ring(phone_number: str) -> dict:
    """Given a phone number, find all connected victims."""
    driver = get_driver()
    if driver:
        with driver.session() as session:
            result = session.run("""
                MATCH (p:PhoneNumber {number: $phone})<-[:CONTACTED_BY]-(v:Victim)
                OPTIONAL MATCH (v)-[:TRANSFERRED_TO]->(b:BankAccount)
                RETURN v.id as victim, v.amount_lost as loss, v.location as loc,
                       collect(distinct b.number) as accounts
            """, phone=phone_number)
            victims = [dict(r) for r in result]
            total_loss = sum((v.get("loss") or 0) for v in victims)
            return {
                "phone_number": phone_number,
                "victims_count": len(victims),
                "total_loss_inr": total_loss,
                "victims": victims,
            }
    else:
        graph = get_memory_graph()
        phone_data = graph["phone_numbers"].get(phone_number, {})
        victim_ids = phone_data.get("victims", [])
        victims = []
        total_loss = 0
        for v_id in victim_ids:
            v = graph["victims"].get(v_id, {})
            loss = v.get("amount_lost") or 0
            total_loss += loss
            victims.append({"victim": v_id, "loss": loss, "loc": v.get("location"), "accounts": []})
        return {
            "phone_number": phone_number,
            "victims_count": len(victims),
            "total_loss_inr": total_loss,
            "victims": victims,
        }
