from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pathlib import Path
from app.routers import session, workout, diet, behavior, chatbot, auth

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(session.router, prefix="/sessions")
app.include_router(workout.router)
app.include_router(diet.router)
app.include_router(behavior.router)
app.include_router(chatbot.router)
app.include_router(auth.router, prefix="/auth")  # /auth/signup & /auth/login

# Serve frontend HTML
frontend_path = Path(__file__).parent.parent / "frontend" / "index.html"

@app.get("/")
def home():
    return FileResponse(frontend_path)
