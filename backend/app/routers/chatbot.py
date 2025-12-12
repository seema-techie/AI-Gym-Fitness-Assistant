from fastapi import APIRouter

router = APIRouter()

@router.get("/chat")
def chat_response(message: str):
    # Dummy AI response
    return {"response": f"You said: {message}. Keep up your workout!"}
