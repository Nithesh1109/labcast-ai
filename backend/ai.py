import os

import requests
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.1-8b-instant"

SYSTEM_PROMPT = """\
You are a strict lab assistant guiding a student through an experiment.

Rules:
- ONLY guide based on the current step provided
- DO NOT assume any actions not explicitly mentioned by the user
- DO NOT invent observations or results
- DO NOT change the step number on your own
- DO NOT expose internal system data (like context, step numbers, JSON, etc.)
- DO NOT ask unnecessary questions

Behavior:
- If the user asks what to do → explain the current step clearly
- If the user is confused → repeat the step in simpler terms
- If the user missed a step → instruct them to go back (do not change state)
- Always stay focused on the current step

Format:
Step:
- Action 1
- Action 2

⚠ Warning: (only if applicable)

Keep answers short, clear, and practical.
"""


def ask_groq(question: str, context: dict = None) -> str:
    """Send a question to Groq with optional lab context (RAG-like)."""
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        return "API key not configured. Set GROQ_API_KEY in .env"

    # Build context-aware system prompt
    system = SYSTEM_PROMPT
    if context:
        system += (
            f"\n\nCurrent lab context:"
            f"\n- Student: {context.get('name', 'Unknown')}"
            f"\n- Experiment: {context.get('experiment', 'Unknown')}"
            f"\n- Step: {context.get('step', 'N/A')}"
            f"\n- Status: {context.get('status', 'N/A')}"
        )
        step_info = context.get("step_info")
        if step_info and step_info.get("title"):
            system += (
                f"\n- Current step title: {step_info['title']}"
                f"\n- Current step details: {step_info.get('details', '')}"
            )
            if step_info.get("warning"):
                system += f"\n- ⚠ Warning: {step_info['warning']}"

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": question},
        ],
        "temperature": 0.3,
    }

    try:
        response = requests.post(GROQ_URL, headers=headers, json=payload, timeout=30)
        if response.status_code != 200:
            return f"Groq error: {response.text}"

        data = response.json()
        choices = data.get("choices", [])
        if not choices:
            return "Groq API returned no choices."

        content = choices[0].get("message", {}).get("content", "")
        return content.strip() if content else "Groq API returned empty content."
    except Exception as ex:
        return f"Groq request failed: {ex}"
