# SafeShield AI 🛡️
### ET AI Hackathon 2026 — Problem Statement 6
### AI for Digital Public Safety: Defeating Counterfeiting, Fraud & Digital Arrest Scams

---

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Gemini 2.0](https://img.shields.io/badge/AI%20Engine-Gemini%202.0%20Flash-blue?style=flat-square&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![Neo4j](https://img.shields.io/badge/Database-Neo4j%20Aura-008CC1?style=flat-square&logo=neo4j&logoColor=white)](https://neo4j.com)

**SafeShield AI** is an advanced, multi-modal public safety intelligence platform. It integrates **specialised AI agents**, a **multilingual citizen chatbot**, a **real-time network graph tracer**, and an **interactive crime heat-mapper** into a cohesive dashboard. 

*National Impact Context:* 11.4 lakh complaints in 2023 · ₹1,776 crore lost in 9 months · 7,000+ digital arrest victims in 2024.

---

## 🖥️ Unified Admin Console Pages

The platform features a premium, responsive navigation shell containing the following screens:

1. **🌐 Public Landing Page (`/`)**: A sleek landing portal highlighting features, platform stats, and direct bento-style shortcuts into citizen & investigator routes.
2. **📊 Intel Dashboard (`/dashboard`)**: The operational cockpit featuring counter animations for scams blocked, money protected, fake notes caught, and a live alert feed.
3. **🚨 Scam Monitor (`/scam`)**: A call transcript inspector that uses NLP to grade calls on a 6-signal risk framework (0–100) and automatically fires alert notifications.
4. **💵 Currency Check (`/currency`)**: An image analyzer using Gemini Vision to inspect bank notes against 8 official RBI security parameters.
5. **🕸️ Fraud Graph (`/graph`)**: A dynamic 2D force-directed network graph mapper linking complaints, victims, fraud phone numbers, and UPI/bank nodes.
6. **🗺️ Crime Map (`/map`)**: An interactive dispatch heat-mapper featuring live alert distribution and one-click officer dispatch overlays.
7. **💬 Citizen Portal (`/citizen`)**: A citizen-facing multilingual help assistant supporting Hindi, Tamil, Bengali, and English.
8. **⚙️ Settings (`/settings`)**: An investigator control center to customize profile names, Department tags, threat thresholds, database nodes, and Twilio credentials.
9. **🚪 Exit Portal (Sidebar Link)**: A direct logout action to exit the admin shell and return to the landing screen.

---

## ⚙️ Quick Start

### 1. Clone / Open this Directory
```
safeshield-ai/
├── backend/    ← FastAPI Python server
├── frontend/   ← React + Vite + Tailwind UI
└── ml/         ← Training data generation scripts
```

### 2. Configure Environment Variables
Copy the template and fill in your keys:
```bash
cp backend/.env.example backend/.env
```

**Required for Core AI Functionality:**
```env
GOOGLE_GEMINI_API_KEY=AIza...   # Get free at: https://aistudio.google.com/apikey
```

**Optional Integration Settings (mock mode will run if empty):**
```env
GOOGLE_MAPS_API_KEY=AIza...     # Maps Javascript API
TWILIO_ACCOUNT_SID=AC...        # SMS/WhatsApp alerts
TWILIO_AUTH_TOKEN=...
NEO4J_URI=neo4j+s://...         # Fraud network database
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=...
```

### 3. Run the Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate           # Windows
source venv/bin/activate         # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*Health Check Status:* `http://localhost:8000/`  
*Swagger Documentation:* `http://localhost:8000/docs`

### 4. Run the Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
```
*Platform Access:* `http://localhost:5173/`

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET  | `/` | System status & AI service verification |
| GET  | `/api/stats` | Dashboard statistics & live counters |
| POST | `/api/scam/analyse` | Perform 6-signal NLP scan on call transcript |
| POST | `/api/currency/check` | Analyze bank note security features |
| POST | `/api/fraud/report` | Submit fraud complaint to build network |
| GET  | `/api/fraud/graph` | Fetch nodes + edges for network graph |
| POST | `/api/fraud/ring` | Deep lookup fraud ring by phone number |
| POST | `/api/chat` | Multilingual citizen chatbot responder |

---

## 🎯 Demo Walkthroughs for Judges

### 📍 Walkthrough 1 — Digital Arrest Scam Monitor
1. Navigate to **Scam Monitor** page.
2. Click **"Load Demo Transcript"** to pre-fill a digital arrest scenario.
3. Click **"Analyse Transcript"**.
4. Watch the risk score animate above 90% and display the 6-signal threat metrics.
5. Notice the warning banner fire at the top (sends WhatsApp alert via Twilio if active).

### 📍 Walkthrough 2 — Currency Security Auditor
1. Navigate to **Currency Check** page.
2. Upload a picture of a ₹500 note (or choose the webcam upload option).
3. The platform sends the note to Gemini Vision.
4. It performs 8 security checks (watermark, security thread, microtext, etc.) and gives a VERDICT: `GENUINE` or `COUNTERFEIT`.

### 📍 Walkthrough 3 — Fraud Graph Ring Analysis
1. Navigate to **Fraud Graph** page.
2. In the right panel, select and submit the mock complaint template buttons (`C-2024-001`, `C-2024-002`, `C-2024-003`) to the database.
3. Watch the force-directed graph dynamically construct the network nodes.
4. Input phone number `+911234567890` in the lookup bar to isolate the fraud ring (highlights multiple connected victims and sums up the total financial loss).

### 📍 Walkthrough 4 — Live Crime Mapper
1. Navigate to **Crime Map** page.
2. View the heatmap highlighting regional scam activities.
3. Interact with the feed cards and click **"Dispatch Team"** to simulate real-time officer dispatch.

---

## 🛠️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    SafeShield AI Platform                    │
├──────────────────┬──────────────────────────────────────────┤
│   React Frontend │              FastAPI Backend              │
│  (Vite + MD3)    │              (Uvicorn Host)              │
│                  │  ┌─────────────────────────────────────┐ │
│  • Dashboard     │  │       Gemini 2.0 Agent Models       │ │
│  • ScamMonitor   │──│  scam_detector (6-signal NLP)       │ │
│  • CurrencyCheck │  │  counterfeit_detector (Vision check)│ │
│  • FraudGraph    │  │  fraud_graph (Entity Extraction)    │ │
│  • CrimeMap      │  │  citizen_shield (Chatbot agent)     │ │
│  • Settings      │  └────────────┬────────────────────────┘ │
│                  │               │                          │
│                  │  ┌────────────▼────────────────────────┐ │
│                  │  │          Database & Gateway         │ │
│                  │  │  Neo4j (graph) · Twilio (SMS/WA)    │ │
│                  │  │  Local Memory Graph (fallback)      │ │
│                  │  └─────────────────────────────────────┘ │
└──────────────────┴──────────────────────────────────────────┘
```

---

## ⚡ Highlights & Innovations

* **Multi-Modal Analytics**: Blends Natural Language Processing, Computer Vision, Graph Theory, and Location mapping in a unified dashboard.
* **Pre-Emptive Intervention**: Detects digital arrest signs and dispatches mobile alerts to protect the victim *before* the financial transaction occurs.
* **Resilient Infrastructure**: Runs in-memory fallback modes for both database (Neo4j) and alerts (Twilio), guaranteeing fully functional demos without active API subscriptions.
* **Court-Ready Evidence**: Transcripts and transaction records are stored as structured nodes in Neo4j, making tracing exportable for FIR filings.
* **Settings Synced Topbar**: Dynamically updates the active investigator name and department from the Settings screen to the header using native DOM events (no reloads required).

---

## 📞 Emergency Contacts
* **1930** — Cyber Crime Helpline (MHA I4C)
* **cybercrime.gov.in** — National Complaint Portal
* **112** — National Emergency Response Support System
