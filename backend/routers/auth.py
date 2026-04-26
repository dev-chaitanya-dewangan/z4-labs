from fastapi import APIRouter, HTTPException, Depends, Header
from pydantic import BaseModel, EmailStr
import hashlib, secrets
import store

router = APIRouter(prefix="/auth", tags=["auth"])

# ── Simple demo JWT (not real JWT — HS256 simulation) ────────────────
def _make_token(user_id: str) -> str:
    tok = secrets.token_urlsafe(32)
    store._tokens[tok] = user_id
    return tok


def _verify_token(authorization: str = Header(...)) -> dict:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.removeprefix("Bearer ").strip()
    user_id = store._tokens.get(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = next((u for u in store._users.values() if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def _hash_pw(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()


# ── Schemas ──────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    credits: int
    tier: str
    created_at: str


class AuthResponse(BaseModel):
    user: UserOut
    token: str
    credits: int


# ── Routes ────────────────────────────────────────────────────────────
@router.post("/register", response_model=AuthResponse)
async def register(body: RegisterRequest):
    if body.email in store._users:
        raise HTTPException(
            status_code=409,
            detail={"error": "Email already registered", "code": "EMAIL_TAKEN", "detail": None},
        )
    uid = store.new_id()
    user = {
        "id": uid,
        "email": body.email,
        "name": body.name,
        "password_hash": _hash_pw(body.password),
        "credits": 50,
        "tier": "explorer",
        "created_at": store.now(),
    }
    store._users[body.email] = user
    token = _make_token(uid)
    out = UserOut(**{k: v for k, v in user.items() if k != "password_hash"})
    return AuthResponse(user=out, token=token, credits=50)


@router.post("/login", response_model=AuthResponse)
async def login(body: LoginRequest):
    user = store._users.get(body.email)
    if not user or user["password_hash"] != _hash_pw(body.password):
        raise HTTPException(
            status_code=401,
            detail={"error": "Invalid email or password", "code": "INVALID_CREDENTIALS", "detail": None},
        )
    token = _make_token(user["id"])
    out = UserOut(**{k: v for k, v in user.items() if k != "password_hash"})
    return AuthResponse(user=out, token=token, credits=user["credits"])


@router.get("/me", response_model=UserOut)
async def me(current_user: dict = Depends(_verify_token)):
    return UserOut(**{k: v for k, v in current_user.items() if k != "password_hash"})
