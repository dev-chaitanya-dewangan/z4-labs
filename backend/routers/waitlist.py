from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
import store

router = APIRouter(tags=["waitlist"])


class WaitlistRequest(BaseModel):
    email: EmailStr
    name: str = ""


class WaitlistResponse(BaseModel):
    message: str
    position: int


@router.post("/waitlist", response_model=WaitlistResponse)
async def join_waitlist(body: WaitlistRequest):
    # Check if already registered
    existing = [w for w in store._waitlist if w["email"] == body.email]
    if existing:
        raise HTTPException(
            status_code=409,
            detail={
                "error": "This email is already on the waitlist.",
                "code": "ALREADY_REGISTERED",
                "detail": None,
            },
        )
    entry = {"email": body.email, "name": body.name, "joined_at": store.now()}
    store._waitlist.append(entry)
    position = len(store._waitlist)
    return WaitlistResponse(
        message="You're on the list! We'll email you when Z4-LAB goes live.",
        position=position,
    )
