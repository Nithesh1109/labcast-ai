"""
auth.py — Simple JWT authentication helpers for LabCast AI.

Uses HS256 with a server-side secret. Tokens carry the student_id claim.
"""

import os
import time

import jwt
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))

# Secret used to sign JWTs — fall back to a dev-only default
JWT_SECRET = os.getenv("JWT_SECRET", "labcast-dev-secret-change-in-prod")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_SECONDS = 60 * 60 * 24  # 24 hours


def create_token(student_id: str) -> str:
    """Create a signed JWT for the given student."""
    payload = {
        "sub": student_id,
        "iat": int(time.time()),
        "exp": int(time.time()) + JWT_EXPIRY_SECONDS,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_token(token: str) -> str | None:
    """Verify a JWT and return the student_id, or None if invalid/expired."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("sub")
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None
