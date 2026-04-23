state = {
    "step": 1,
    "progress": 0,
    "status": "Running",
}


def get_state() -> dict:
    return state.copy()


def update_state() -> dict:
    state["step"] += 1
    state["progress"] = min(state["progress"] + 30, 100)
    state["status"] = "Critical" if state["step"] == 2 else "Running"
    return get_state()
