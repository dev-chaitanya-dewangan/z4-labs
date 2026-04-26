"""
Z4-LAB Backend — FastAPI with demo mock state machine
RUNPOD_ENV=development: no real GPU calls, all simulated
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from routers import health, waitlist, auth, jobs, credits, models

load_dotenv()

app = FastAPI(
    title="Z4-LAB API",
    description="Train any robot. No PhD required.",
    version="0.1.0-demo",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://z4-lab.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ─────────────────────────────────────────────────────────
app.include_router(health.router)
app.include_router(waitlist.router, prefix="/v1")
app.include_router(auth.router, prefix="/v1")
app.include_router(jobs.router, prefix="/v1")
app.include_router(credits.router, prefix="/v1")
app.include_router(models.router, prefix="/v1")


@app.get("/")
async def root():
    env = os.getenv("RUNPOD_ENV", "development")
    return {
        "service": "Z4-LAB API",
        "version": "0.1.0-demo",
        "runpod_env": env,
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=True,
    )
