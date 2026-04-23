import json
import os


def _load_manuals() -> dict:
    """Load and merge all *_manual.json files from the backend directory."""
    base_dir = os.path.dirname(__file__)
    merged = {}
    for filename in os.listdir(base_dir):
        if filename.endswith("_manual.json"):
            filepath = os.path.join(base_dir, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    data = json.load(f)
                for key, value in data.items():
                    normalized = key.lower().strip()
                    merged[normalized] = value
            except Exception:
                pass
    return merged


MANUALS = _load_manuals()


def get_experiments() -> list:
    """Return a sorted list of all experiment names."""
    return sorted(MANUALS.keys())


def get_step(experiment: str, step: int) -> dict:
    """Return step info for a given experiment and step number."""
    normalized = experiment.lower().strip()
    exp_data = MANUALS.get(normalized, {})
    step_data = exp_data.get(str(step), {})
    return {
        "title": step_data.get("title", ""),
        "details": step_data.get("details", ""),
        "warning": step_data.get("warning", ""),
    }


def get_total_steps(experiment: str) -> int:
    """Return the total number of steps for an experiment."""
    normalized = experiment.lower().strip()
    exp_data = MANUALS.get(normalized, {})
    return len(exp_data)
