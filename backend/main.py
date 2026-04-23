from fastapi import FastAPI
from pydantic import BaseModel, Field

from ai import ask_ai
from state import get_state, update_state

app = FastAPI(title="LabCast AI Backend")


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


@app.get("/")
def root() -> dict:
    return {"message": "LabCast Backend Running"}


@app.post("/chat")
def chat(payload: ChatRequest) -> dict:
    reply = ask_ai(payload.message)
    new_state = update_state()
    return {"reply": reply, "state": new_state}


@app.get("/state")
def read_state() -> dict:
    return get_state()
