from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime
from app.database import sessions_collection

router = APIRouter()

# Pydantic model for logging a session
class SessionLog(BaseModel):
    user_id: str
    reps: int
    score: int
    timestamp: str = datetime.utcnow().isoformat()  # default current time

# POST endpoint to log a workout session
@router.post("/")
def log_session(item: SessionLog):
    try:
        sessions_collection.insert_one(item.dict())
        return {"message": "Session logged successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error logging session: {e}")

# GET endpoint to fetch all sessions
@router.get("/")
def get_sessions():
    try:
        sessions = list(sessions_collection.find({}, {"_id": 0}))  # exclude Mongo _id
        return {"sessions": sessions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching sessions: {e}")

