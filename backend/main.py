import os
from typing import Optional

from fastapi import FastAPI, Request, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from ai import ask_groq
from auth import create_token, verify_token
from state import (
    get_state,
    update_state,
    set_experiment,
    reset_state,
    login,
    get_dashboard,
    add_note,
    get_notes,
    mark_completed,
)
from manual import get_step, get_experiments, get_total_steps

app = FastAPI(title="LabCast AI Backend")

# --- CORS middleware (allow all origins for development) ---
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


# --- Helpers ---

def ok(data: dict | list | None = None, message: str = "") -> dict:
    """Standard success envelope."""
    return {"success": True, "data": data, "message": message}


def fail(message: str, status: int = 400) -> JSONResponse:
    """Standard error envelope."""
    return JSONResponse(
        status_code=status,
        content={"success": False, "data": None, "message": message},
    )


def _get_student_id(authorization: Optional[str]) -> str:
    """Extract and validate a student_id from the Authorization header."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.split(" ", 1)[1]
    student_id = verify_token(token)
    if not student_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return student_id


# --- Request models ---

class LoginRequest(BaseModel):
    student_id: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


class SelectRequest(BaseModel):
    name: str = Field(..., min_length=1)
    experiment: str = Field(..., min_length=1)


class NoteRequest(BaseModel):
    text: str = Field(..., min_length=1)


# --- Endpoints ---

@app.get("/", response_class=HTMLResponse)
def root(request: Request):
    """Serve the HTML frontend."""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/health")
def health():
    return ok({"status": "ok"}, "Server is running")


# ---------- Auth ----------

@app.post("/auth/login")
def auth_login(payload: LoginRequest):
    """Validate student credentials and return a JWT."""
    user = login(payload.student_id, payload.password)
    if not user:
        return fail("Invalid student ID or password", 401)
    token = create_token(payload.student_id)
    return ok(
        {
            "student_id": user["student_id"],
            "name": user["name"],
            "token": token,
        },
        "Login successful",
    )


# ---------- Dashboard ----------

@app.get("/dashboard")
def dashboard(authorization: Optional[str] = Header(None)):
    """Return dashboard stats for the authenticated student."""
    student_id = _get_student_id(authorization)
    data = get_dashboard()
    return ok(data)


# ---------- Experiments ----------

@app.get("/experiments")
def experiments():
    """Return all available experiment names."""
    return ok({"experiments": get_experiments()})


@app.post("/select")
def select(
    payload: SelectRequest,
    authorization: Optional[str] = Header(None),
):
    """Set the student name and experiment."""
    _get_student_id(authorization)  # auth check
    set_experiment(payload.name, payload.experiment)
    state = get_state()
    step_info = get_step(state["experiment"], state["step"])
    return ok({"state": state, "step_info": step_info}, "Experiment selected")


# ---------- Chat ----------

@app.post("/chat")
def chat(
    payload: ChatRequest,
    authorization: Optional[str] = Header(None),
):
    """Chat with AI, injecting current lab context."""
    _get_student_id(authorization)  # auth check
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
    return ok({"reply": reply, "state": new_state})


# ---------- State ----------

@app.get("/state")
def read_state(authorization: Optional[str] = Header(None)):
    _get_student_id(authorization)  # auth check
    state = get_state()
    step_info = get_step(state["experiment"], state["step"])
    return ok({"state": state, "step_info": step_info})


# ---------- Notes ----------

@app.get("/notes")
def list_notes(authorization: Optional[str] = Header(None)):
    """Return all notes for the authenticated student."""
    student_id = _get_student_id(authorization)
    return ok({"notes": get_notes(student_id)})


@app.post("/notes")
def create_note(
    payload: NoteRequest,
    authorization: Optional[str] = Header(None),
):
    """Save a note for the authenticated student."""
    student_id = _get_student_id(authorization)
    add_note(student_id, payload.text)
    return ok({"notes": get_notes(student_id)}, "Note saved")


# ---------- Reset ----------

@app.post("/reset")
def reset(authorization: Optional[str] = Header(None)):
    """Reset state to initial values."""
    _get_student_id(authorization)  # auth check
    reset_state()
    return ok(message="State reset")
