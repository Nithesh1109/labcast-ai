# LabCast AI

AI-powered lab assistant for guided experiments. Uses Groq (LLaMA 3.1) to answer questions with context from lab manuals (RAG-like).

## Architecture

```
Browser (phone / laptop)
        ↓
   http://YOUR_IP:8000
        ↓
   FastAPI (serves UI + API)
        ↓
   Groq AI (llama-3.1-8b-instant)
```

## Tech Stack

- **Backend:** FastAPI + Jinja2
- **AI:** Groq API (LLaMA 3.1 8B Instant)
- **Frontend:** HTML / CSS / JS (served by FastAPI)
- **State:** In-memory (no database)

## Project Structure

```
labcast/
├── backend/
│   ├── main.py              # FastAPI app + endpoints
│   ├── ai.py                # Groq API integration
│   ├── state.py             # In-memory session state
│   ├── manual.py            # Lab manual loader (RAG context)
│   ├── beee_manual.json     # BEEE experiments
│   ├── BME_manual.json      # BME experiments
│   ├── templates/
│   │   └── index.html       # Web UI
│   ├── requirements.txt
│   └── .env                 # GROQ_API_KEY (not committed)
├── frontend/
│   └── app.py               # Legacy Streamlit UI (deprecated)
├── .gitignore
└── README.md
```

## Setup

### 1. Install dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Set your Groq API key

Create `backend/.env`:

```
GROQ_API_KEY=your_groq_api_key_here
```

Or set it in your shell:

```powershell
$env:GROQ_API_KEY="your_groq_api_key_here"
```

### 3. Run the server

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Then open **http://localhost:8000** in your browser.

## Access from Phone

Find your PC's IP address:

```powershell
ipconfig
```

Look for `IPv4 Address` under your active network adapter (e.g. `192.168.1.5`).

On your phone, open:

```
http://YOUR_IP:8000
```

> Both devices must be on the same Wi-Fi network.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Serve HTML UI |
| `GET` | `/health` | Health check → `{"status": "ok"}` |
| `POST` | `/chat` | Send message → AI reply + updated state |
| `GET` | `/state` | Get current session state |
| `GET` | `/experiments` | List available experiments |
| `POST` | `/select` | Set student name + experiment |
| `POST` | `/reset` | Reset state to step 1 |
