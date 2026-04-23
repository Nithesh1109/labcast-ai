import os

import requests
from dotenv import load_dotenv

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.1-8b-instant"

SYSTEM_PROMPT = (
    "You are a lab assistant.\n"
    "Answer in steps.\n"
    "Mark dangerous steps with ⚠."
)


load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))


def ask_ai(message: str) -> str:
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        return "Groq API key not configured. Set GROQ_API_KEY in backend/.env or environment."

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": message},
        ],
        "temperature": 0.3,
    }

    try:
        response = requests.post(GROQ_URL, headers=headers, json=payload, timeout=30)
        if response.status_code != 200:
            return f"Groq API error {response.status_code}: {response.text}"

        data = response.json()
        choices = data.get("choices", [])
        if not choices:
            return "Groq API returned no choices."

        content = choices[0].get("message", {}).get("content", "")
        return content.strip() if content else "Groq API returned empty content."
    except Exception as ex:
        return f"Groq request failed: {ex}"
