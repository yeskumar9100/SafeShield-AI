import os
from dotenv import load_dotenv

load_dotenv()

_driver = None

# In-memory fallback when Neo4j is not configured
_memory_graph: dict = {
    "victims": {},
    "phone_numbers": {},
    "bank_accounts": {},
    "relationships": []
}

def is_configured() -> bool:
    uri = os.getenv("NEO4J_URI", "")
    return bool(uri) and not uri.startswith("neo4j+s://xxxxx")

def get_driver():
    global _driver
    if not is_configured():
        return None
    if _driver is None:
        from neo4j import GraphDatabase
        _driver = GraphDatabase.driver(
            os.environ["NEO4J_URI"],
            auth=(os.environ["NEO4J_USERNAME"], os.environ["NEO4J_PASSWORD"])
        )
    return _driver

def get_memory_graph():
    return _memory_graph

def add_to_memory_graph(entities: dict, complaint_id: str):
    """Add extracted entities to the in-memory graph."""
    victim_id = entities.get("victim_id", complaint_id)
    _memory_graph["victims"][victim_id] = {
        "id": victim_id,
        "fraud_type": entities.get("fraud_type"),
        "amount_lost": entities.get("amount_lost_inr"),
        "location": entities.get("location"),
        "complaint_id": complaint_id
    }
    for phone in entities.get("entities", {}).get("phone_numbers", []):
        if phone not in _memory_graph["phone_numbers"]:
            _memory_graph["phone_numbers"][phone] = {"number": phone, "victims": []}
        if victim_id not in _memory_graph["phone_numbers"][phone]["victims"]:
            _memory_graph["phone_numbers"][phone]["victims"].append(victim_id)
        _memory_graph["relationships"].append({
            "from": victim_id, "to": phone,
            "type": "CONTACTED_BY", "from_type": "Victim", "to_type": "PhoneNumber"
        })

    for acc in entities.get("entities", {}).get("bank_accounts", []):
        if acc not in _memory_graph["bank_accounts"]:
            _memory_graph["bank_accounts"][acc] = {"number": acc, "victims": []}
        if victim_id not in _memory_graph["bank_accounts"][acc]["victims"]:
            _memory_graph["bank_accounts"][acc]["victims"].append(victim_id)
        _memory_graph["relationships"].append({
            "from": victim_id, "to": acc,
            "type": "TRANSFERRED_TO", "from_type": "Victim", "to_type": "BankAccount"
        })

def get_graph_data():
    """Return graph nodes and edges for frontend visualisation."""
    nodes = []
    edges = []

    for v_id, v in _memory_graph["victims"].items():
        nodes.append({"id": v_id, "label": v_id, "type": "Victim",
                       "fraud_type": v["fraud_type"], "amount": v["amount_lost"],
                       "location": v["location"]})

    for phone, data in _memory_graph["phone_numbers"].items():
        nodes.append({"id": phone, "label": phone, "type": "PhoneNumber"})

    for acc, data in _memory_graph["bank_accounts"].items():
        nodes.append({"id": acc, "label": acc, "type": "BankAccount"})

    for rel in _memory_graph["relationships"]:
        edges.append({"source": rel["from"], "target": rel["to"], "type": rel["type"]})

    return {"nodes": nodes, "edges": edges}
