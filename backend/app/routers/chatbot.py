from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.services.coach_service import analyze_form, ask_coach

router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[dict] = Field(default_factory=list)
    context: dict | None = None


class FormCheckRequest(BaseModel):
    exercise: str = "Squat"
    pain_or_issue: str = ""
    experience: str = "intermediate"
    knee_angle: int | None = None
    torso_lean: int | None = None


@router.post("/chat")
async def coach_chat(req: ChatRequest):
    return await ask_coach(message=req.message, history=req.history, context=req.context)


@router.get("/chat")
async def coach_chat_legacy(message: str):
    res = await ask_coach(message=message)
    return {"response": res["reply"], **res}


@router.post("/form-check")
def form_check(req: FormCheckRequest):
    return analyze_form(
        exercise=req.exercise,
        pain_or_issue=req.pain_or_issue,
        experience=req.experience,
        knee_angle=req.knee_angle,
        torso_lean=req.torso_lean,
    )
