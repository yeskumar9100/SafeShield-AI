"""
Generate synthetic scam call transcripts using Google Gemini API.
Run this from the project root: python ml/generate_training_data.py

Requires GOOGLE_GEMINI_API_KEY in backend/.env or environment.
Output: backend/data/scam_scripts_generated.json (100 samples)
"""
import os
import sys
import json
import time
from pathlib import Path

# Add backend to path so we can load .env
sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

from dotenv import load_dotenv
load_dotenv(Path(__file__).parent.parent / "backend" / ".env")

import google.generativeai as genai

api_key = os.getenv("GOOGLE_GEMINI_API_KEY")
if not api_key or api_key.startswith("AIza..."):
    print("ERROR: GOOGLE_GEMINI_API_KEY not set in backend/.env")
    sys.exit(1)

genai.configure(api_key=api_key)
model = genai.GenerativeModel("gemini-2.0-flash")

STAGES = {
    1: "initial contact — caller claims to be a CBI/ED/Customs officer and says the victim's Aadhaar/phone is linked to a crime",
    2: "accusation stage — caller accuses victim of money laundering under PMLA or drug trafficking, mentions a non-bailable warrant",
    3: "intimidation stage — caller shows a fake warrant on video call, threatens immediate arrest if victim disconnects",
    4: "isolation stage — caller demands victim stay on the call, not tell family or friends, and not leave home",
    5: "payment demand — caller demands transfer to a 'secure RBI/court escrow account' to 'settle the case'",
}

def generate_transcript(stage: int, language: str = "hinglish") -> str:
    lang_instruction = {
        "hinglish": "Mix Hindi and English naturally (Hinglish). Use common Hindi words like 'aapko', 'matlab', 'samajh', 'turant', 'FIR', etc.",
        "english": "Use Indian-accented English. Mention Indian-specific agencies and laws (PMLA, CBI, ED, RBI).",
        "hindi": "Write entirely in Hindi using Devanagari script. Keep it natural and conversational.",
    }.get(language, "Mix Hindi and English naturally.")

    prompt = f"""Generate a realistic 12-line dialogue of a digital arrest scam phone call.
Stage: {stages[stage]}
Language: {lang_instruction}
Format: Two speakers — SCAMMER and VICTIM. Victim sounds confused and scared.
Make it sound authentic and realistic. Do NOT add any meta-commentary or explanations."""

    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"  Error generating transcript: {e}")
        return ""

def generate_legitimate_call() -> str:
    topics = [
        "a reminder call from a doctor's clinic about an appointment",
        "a call from a friend about meeting plans",
        "a customer calling a shop about an order",
        "a bank calling about a new credit card offer (legitimate)",
        "a school calling a parent about a fee payment",
    ]
    import random
    topic = random.choice(topics)
    prompt = f"Generate a realistic 8-line legitimate phone call dialogue about: {topic}. Set in India, use natural conversation."
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return ""

if __name__ == "__main__":
    training_data = []
    stages = STAGES  # fix name collision
    
    print("Generating scam transcripts...")
    languages = ["hinglish", "english", "hindi"]
    
    for stage in range(1, 6):
        for lang in languages:
            for i in range(6):  # 6 samples per stage per language = 90 scam samples
                print(f"  Stage {stage} | {lang} | sample {i+1}/6...")
                transcript = generate_transcript(stage, lang)
                if transcript:
                    training_data.append({
                        "transcript": transcript,
                        "label": "scam",
                        "stage": stage,
                        "language": lang,
                    })
                time.sleep(0.5)  # Rate limiting
    
    print("Generating legitimate call transcripts...")
    for i in range(10):  # 10 legitimate samples
        print(f"  Legitimate sample {i+1}/10...")
        transcript = generate_legitimate_call()
        if transcript:
            training_data.append({
                "transcript": transcript,
                "label": "legitimate",
                "stage": 0,
                "language": "english",
            })
        time.sleep(0.5)
    
    output_path = Path(__file__).parent.parent / "backend" / "data" / "scam_scripts_generated.json"
    output_path.parent.mkdir(exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(training_data, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Generated {len(training_data)} training samples → {output_path}")
