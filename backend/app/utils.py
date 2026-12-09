import hashlib
import hmac
import json
import os
from datetime import datetime, timedelta, timezone
import jwt
from app.config import settings

try:
    from passlib.context import CryptContext

    _pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
except Exception:
    _pwd_context = None


def hash_password(password: str) -> str:
    if _pwd_context is not None:
        try:
            return _pwd_context.hash(password[:72])
        except Exception:
            pass
    salt = os.urandom(16).hex()
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"pbkdf2${salt}${digest}"


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if hashed_password.startswith("pbkdf2$"):
        try:
            _, salt, digest = hashed_password.split("$", 2)
            expected = hashlib.pbkdf2_hmac(
                "sha256", plain_password.encode(), salt.encode(), 100_000
            ).hex()
            return hmac.compare_digest(expected, digest)
        except ValueError:
            return False
    if _pwd_context is not None:
        try:
            return _pwd_context.verify(plain_password[:72], hashed_password)
        except Exception:
            return False
    return False


def create_access_token(data: dict) -> str:
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        hours=settings.ACCESS_TOKEN_EXPIRE_HOURS
    )
    payload["exp"] = expire
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None


def safe_json_loads(raw: str | None, fallback):
    if not raw:
        return fallback
    try:
        return json.loads(raw)
    except (TypeError, ValueError):
        return fallback
