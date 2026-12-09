import json
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.database import get_conn
from app.services.fitness_engine import generate_diet_plan
from app.utils import safe_json_loads

router = APIRouter()


class DietGenerateRequest(BaseModel):
    weight_kg: float = Field(default=75.0, ge=35, le=250)
    height_cm: float = Field(default=175.0, ge=120, le=230)
    age: int = Field(default=28, ge=14, le=90)
    sex: str = "male"
    activity_level: str = "moderate"
    goal: str = "muscle_gain"
    diet_type: str = "balanced"
    variation: int = 0


class DietSaveRequest(BaseModel):
    user_email: str = "demo@aigym.fit"
    title: str
    goal: str
    diet_type: str
    calories: int
    protein_g: int
    carbs_g: int
    fats_g: int
    plan: dict


@router.post("/generate")
def generate_plan(req: DietGenerateRequest):
    plan = generate_diet_plan(
        weight_kg=req.weight_kg,
        height_cm=req.height_cm,
        age=req.age,
        sex=req.sex,
        activity_level=req.activity_level,
        goal=req.goal,
        diet_type=req.diet_type,
        variation=req.variation,
    )
    return {"plan": plan}


@router.post("/")
def save_diet(req: DietSaveRequest):
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO diet_plans (user_email, title, goal, diet_type, calories, protein_g, carbs_g, fats_g, plan_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                req.user_email,
                req.title,
                req.goal,
                req.diet_type,
                req.calories,
                req.protein_g,
                req.carbs_g,
                req.fats_g,
                json.dumps(req.plan),
                now,
            ),
        )
        new_id = cur.lastrowid
    return {"message": "Diet plan saved", "id": new_id}


@router.get("/")
def get_all_diets():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, user_email, title, goal, diet_type, calories, protein_g, carbs_g, fats_g, plan_json, created_at "
            "FROM diet_plans ORDER BY id DESC"
        ).fetchall()
    diets = []
    for r in rows:
        diets.append(
            {
                "id": r["id"],
                "user_email": r["user_email"],
                "title": r["title"],
                "goal": r["goal"],
                "diet_type": r["diet_type"],
                "calories": r["calories"],
                "protein_g": r["protein_g"],
                "carbs_g": r["carbs_g"],
                "fats_g": r["fats_g"],
                "plan": safe_json_loads(r["plan_json"], {}),
                "created_at": r["created_at"],
            }
        )
    return {"diets": diets}


@router.delete("/{diet_id}")
def delete_diet(diet_id: int):
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM diet_plans WHERE id = ?", (diet_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Diet plan not found")
    return {"message": "Diet plan deleted"}
