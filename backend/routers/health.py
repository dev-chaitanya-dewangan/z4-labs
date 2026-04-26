from fastapi import APIRouter
import os

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "db": "ok (in-memory demo)",
        "redis": "ok (in-memory demo)",
        "runpod_env": os.getenv("RUNPOD_ENV", "development"),
    }
