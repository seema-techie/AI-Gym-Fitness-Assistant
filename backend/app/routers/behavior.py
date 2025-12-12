from fastapi import APIRouter

router = APIRouter()

@router.get("/behavior_tips")
def behavior_tips():
    return {"tips": ["Stay consistent", "Rest properly", "Track progress"]}

