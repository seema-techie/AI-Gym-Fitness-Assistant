from fastapi import APIRouter

router = APIRouter()


@router.get("/behavior_tips")
def behavior_tips():
    return {
        "tips": [
            "Anchor workouts to the same 60-minute calendar block 4x/week.",
            "Log your top set immediately after finishing to trigger progressive overload.",
            "Prioritize 7.5+ hours of sleep and 30g+ protein within 2 hours post-training.",
        ]
    }
