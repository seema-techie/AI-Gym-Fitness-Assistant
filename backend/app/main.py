from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import get_storage_status, init_db
from app.routers import auth, behavior, chatbot, diet, session, workout


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db(seed=True)
    yield


app = FastAPI(
    title="AI Gym & Fitness Assistant API",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(workout.router, prefix="/workouts", tags=["Workouts"])
app.include_router(diet.router, prefix="/diet", tags=["Diet"])
app.include_router(session.router, prefix="/sessions", tags=["Sessions"])
app.include_router(chatbot.router, prefix="/coach", tags=["AI Coach"])
app.include_router(behavior.router, prefix="/behavior", tags=["Behavior"])


@app.get("/")
def root():
    return {
        "app": "AI Gym & Fitness Assistant API",
        "version": "2.0.0",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
def health():
    ai_mode = "demo"
    if settings.LLM_PROVIDER == "openai" and settings.OPENAI_API_KEY:
        ai_mode = "openai"
    elif settings.LLM_PROVIDER == "gemini" and settings.GEMINI_API_KEY:
        ai_mode = "gemini"

    return {
        "status": "ok",
        "storage": get_storage_status(),
        "ai_mode": ai_mode,
    }
