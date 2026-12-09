import json
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.database import get_conn
from app.services.fitness_engine import generate_workout_plan
from app.utils import safe_json_loads

router = APIRouter()


class WorkoutGenerateRequest(BaseModel):
    goal: str = "muscle_gain"
    level: str = "intermediate"
    equipment: str = "full_gym"
    days_per_week: int = Field(default=4, ge=2, le=6)
    focus: str = ""


class WorkoutSaveRequest(BaseModel):
    user_email: str = "demo@aigym.fit"
    title: str
    goal: str = "muscle_gain"
    level: str = "intermediate"
    equipment: str = "full_gym"
    days_per_week: int = 4
    plan: dict


@router.post("/generate")
def generate_plan(req: WorkoutGenerateRequest):
    plan = generate_workout_plan(
        goal=req.goal,
        level=req.level,
        equipment=req.equipment,
        days_per_week=req.days_per_week,
        focus=req.focus,
    )
    return {"plan": plan}


@router.post("/")
def save_workout_plan(req: WorkoutSaveRequest):
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO workout_plans (user_email, title, goal, level, equipment, days_per_week, plan_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                req.user_email,
                req.title,
                req.goal,
                req.level,
                req.equipment,
                req.days_per_week,
                json.dumps(req.plan),
                now,
            ),
        )
        new_id = cur.lastrowid
    return {"message": "Workout plan saved", "id": new_id}


@router.get("/")
def get_all_workouts():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, user_email, title, goal, level, equipment, days_per_week, plan_json, created_at "
            "FROM workout_plans ORDER BY id DESC"
        ).fetchall()
    workouts = []
    for r in rows:
        workouts.append(
            {
                "id": r["id"],
                "user_email": r["user_email"],
                "title": r["title"],
                "goal": r["goal"],
                "level": r["level"],
                "equipment": r["equipment"],
                "days_per_week": r["days_per_week"],
                "plan": safe_json_loads(r["plan_json"], {}),
                "created_at": r["created_at"],
            }
        )
    return {"workouts": workouts}


@router.delete("/{plan_id}")
def delete_workout(plan_id: int):
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM workout_plans WHERE id = ?", (plan_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Workout plan not found")
    return {"message": "Workout plan deleted"}
