import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from ai import ask_groq
from state import get_state, update_state, set_experiment, reset_state
from manual import get_step, get_experiments, get_total_steps

app = FastAPI(title="LabCast AI Backend")

# --- CORS middleware (allow all origins for hackathon) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

templates = Jinja2Templates(
    directory=os.path.join(os.path.dirname(__file__), "templates")
)


# --- Request models ---

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


class SelectRequest(BaseModel):
    name: str = Field(..., min_length=1)
    experiment: str = Field(..., min_length=1)


# --- Endpoints ---

@app.get("/", response_class=HTMLResponse)
def root(request: Request):
    """Serve the HTML frontend."""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/chat")
def chat(payload: ChatRequest):
    """Chat with AI, injecting current lab context."""
    state = get_state()
    step_info = get_step(state["experiment"], state["step"])
    context = {
        "name": state["name"],
        "experiment": state["experiment"],
        "step": state["step"],
        "step_info": step_info,
        "status": state["status"],
    }
    reply = ask_groq(payload.message, context)
    max_steps = get_total_steps(state["experiment"])
    new_state = update_state(max_steps)
    return {"reply": reply, "state": new_state}


@app.get("/state")
def read_state():
    return get_state()


@app.get("/experiments")
def experiments():
    """Return all available experiment names."""
    return {"experiments": get_experiments()}


@app.post("/select")
def select(payload: SelectRequest):
    """Set the student name and experiment."""
    set_experiment(payload.name, payload.experiment)
    state = get_state()
    step_info = get_step(state["experiment"], state["step"])
    return {"state": state, "step_info": step_info}


@app.post("/reset")
def reset():
    """Reset state to initial values."""
    reset_state()
