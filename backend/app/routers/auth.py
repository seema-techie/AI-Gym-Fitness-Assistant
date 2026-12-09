from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, EmailStr, Field
from app.database import get_conn
from app.utils import create_access_token, decode_access_token, hash_password, verify_password

router = APIRouter()


class UserSignup(BaseModel):
    username: str = Field(..., min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


def get_optional_user(authorization: str | None = Header(default=None)) -> dict | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    return decode_access_token(token)


@router.post("/signup")
def signup(user: UserSignup):
    now = datetime.now(timezone.utc).isoformat()
    email = user.email.lower().strip()
    with get_conn() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        pw_hash = hash_password(user.password)
        conn.execute(
            "INSERT INTO users (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (user.username.strip(), email, pw_hash, now),
        )
    token = create_access_token({"sub": email, "username": user.username.strip()})
    return {
        "msg": "Account created successfully",
        "token": token,
        "user": {"username": user.username.strip(), "email": email},
    }


@router.post("/login")
def login(user: UserLogin):
    email = user.email.lower().strip()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, username, email, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
    if not row or not verify_password(user.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": row["email"], "username": row["username"]})
    return {
        "msg": f"Welcome back, {row['username']}",
        "token": token,
        "user": {"username": row["username"], "email": row["email"]},
    }


@router.post("/demo")
def demo_login():
    email = "demo@aigym.fit"
    with get_conn() as conn:
        row = conn.execute(
            "SELECT username, email FROM users WHERE email = ?", (email,)
        ).fetchone()
    username = row["username"] if row else "Alex Mercer"
    token = create_access_token({"sub": email, "username": username})
    return {
        "msg": f"Signed in as {username}",
        "token": token,
        "user": {"username": username, "email": email},
    }


@router.get("/me")
def me(current_user: dict | None = Depends(get_optional_user)):
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {
        "user": {
            "email": current_user.get("sub"),
            "username": current_user.get("username", "Athlete"),
        }
    }
