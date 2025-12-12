from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from app.database import users_collection
from app.utils import hash_password, verify_password

router = APIRouter()

# Models
class UserSignup(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Signup
@router.post("/signup")
def signup(user: UserSignup):
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = hash_password(user.password)  # ✅ Only use utils function
    user_dict = {"username": user.username, "email": user.email, "password": hashed_pw}
    users_collection.insert_one(user_dict)
    return {"msg": "User registered successfully"}

# Login
@router.post("/login")
def login(user: UserLogin):
    db_user = users_collection.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"msg": f"Welcome {db_user['username']}"}
