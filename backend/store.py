"""Shared in-memory store for demo mode — replaces DB + Redis"""

import uuid
from datetime import datetime
from typing import Any

# In-memory stores
_waitlist: list[dict[str, Any]] = []
_users: dict[str, dict[str, Any]] = {}   # email → user
_tokens: dict[str, str] = {}             # token → user_id
_jobs: dict[str, dict[str, Any]] = {}    # job_id → job
_models: dict[str, dict[str, Any]] = {}  # model_id → model


def new_id() -> str:
    return str(uuid.uuid4())[:12]


def now() -> str:
    return datetime.utcnow().isoformat() + "Z"
