import requests

# --- Mock users (no database, no auth library) ---
USERS = {
    "1RV21EC001": {"name": "Nithesh", "password": "pass123"},
    "1RV21EC002": {"name": "Student2", "password": "pass123"},
}

# --- ESP32 config ---
ESP32_IP = "http://192.168.1.100"  # Change to your ESP32 IP

# --- Session state (single-user, in-memory) ---
state = {
    "student_id": "",
    "name": "Student",
    "experiment": "",
    "step": 1,
    "progress": 0,
    "status": "Running",
}

# --- Per-student notes ---
notes_store: dict[str, list[str]] = {}

# --- Completed experiments tracker ---
completed_experiments: dict[str, list[str]] = {}


def get_state() -> dict:
    return state.copy()


def login(student_id: str, password: str) -> dict | None:
    """Validate credentials. Returns user info or None."""
    user = USERS.get(student_id)
    if user and user["password"] == password:
        state["student_id"] = student_id
        state["name"] = user["name"]
        return {"student_id": student_id, "name": user["name"]}
    return None


def set_experiment(name: str, experiment: str):
    """Initialize a session with student name and experiment."""
    state["name"] = name
    state["experiment"] = experiment
    state["step"] = 1
    state["progress"] = 0
    state["status"] = "Running"


def update_state(max_steps: int = 10) -> dict:
    """Advance to the next step without exceeding total steps."""
    if state["step"] < max_steps:
        state["step"] += 1
    state["progress"] = min(int((state["step"] / max_steps) * 100), 100) if max_steps else 0

    if state["progress"] >= 100:
        state["status"] = "Completed"
    elif state["step"] == 2:
        state["status"] = "Critical"
    else:
        state["status"] = "Running"

    return get_state()


def reset_state():
    """Reset step, progress, and status back to initial values."""
    state["step"] = 1
    state["progress"] = 0
    state["status"] = "Running"


def mark_completed(student_id: str, experiment: str):
    """Track a completed experiment for a student."""
    if student_id not in completed_experiments:
        completed_experiments[student_id] = []
    if experiment and experiment not in completed_experiments[student_id]:
        completed_experiments[student_id].append(experiment)


def get_dashboard() -> dict:
    """Return dashboard data for the current student."""
    sid = state["student_id"]
    from manual import get_experiments
    all_exps = get_experiments()
    done = completed_experiments.get(sid, [])
    return {
        "student_id": sid,
        "name": state["name"],
        "total_experiments": len(all_exps),
        "completed_experiments": len(done),
        "completed_list": done,
        "current_experiment": state["experiment"],
    }


def add_note(student_id: str, note: str):
    """Save a note and forward to ESP32 (best-effort)."""
    if student_id not in notes_store:
        notes_store[student_id] = []
    notes_store[student_id].append(note)

    # Forward to ESP32 — ignore failures
    try:
        requests.post(f"{ESP32_IP}/note", data=note, timeout=2)
    except Exception:
        pass


def get_notes(student_id: str) -> list[str]:
    """Return all notes for a student."""
    return notes_store.get(student_id, [])
