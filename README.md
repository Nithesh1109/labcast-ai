# LabCast AI

Simple working prototype with a terminal chatbot and terminal dashboard.

## Goal

- Chatbot runs as a phone-like text client
- Backend connects chatbot to Groq AI
- Laptop runs a dashboard simulation in terminal
- Dashboard updates in near real-time from chat state
- No login, no database, no JWT

## Tech Stack

- FastAPI (backend)
- requests (Groq API + clients)
- Python terminal scripts (chat + dashboard)

## Project Structure

labcast/
- backend/
  - main.py
  - ai.py
  - state.py
  - requirements.txt
- frontend/
  - chat.py
  - dashboard.py
- README.md

## Groq API Key

Set your API key before running backend:

```powershell
$env:GROQ_API_KEY="your_groq_api_key"
```

Optional: you can also keep `GROQ_API_KEY=...` in `backend/.env`.

## Install

From `labcast/backend`:

```bash
pip install -r requirements.txt
```

## Run

Backend:

```bash
uvicorn main:app --reload
```

Chat client:

```bash
python chat.py
```

Dashboard:

```bash
python dashboard.py
```

## API Endpoints

- `GET /` -> backend health message
- `POST /chat` -> send message, receive AI reply + updated state
- `GET /state` -> current step/progress/status
