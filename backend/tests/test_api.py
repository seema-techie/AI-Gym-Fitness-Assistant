import os
import tempfile
from fastapi.testclient import TestClient

# Isolate test database before importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["SQLITE_DB_PATH"] = _tmp_db.name

from app.main import app  # noqa: E402
from app.database import init_db  # noqa: E402

init_db(seed=True)
client = TestClient(app)


def test_health_and_root():
    r = client.get("/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert data["storage"] in ("sqlite", "mongodb")

    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["version"] == "2.0.0"


def test_auth_signup_login_and_demo():
    demo = client.post("/auth/demo")
    assert demo.status_code == 200
    assert demo.json()["token"]

    signup = client.post(
        "/auth/signup",
        json={
            "username": "Test Athlete",
            "email": "athlete@test.fit",
            "password": "StrongPassword123",
        },
    )
    assert signup.status_code == 200
    token = signup.json()["token"]

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "athlete@test.fit"

    login = client.post(
        "/auth/login",
        json={"email": "athlete@test.fit", "password": "StrongPassword123"},
    )
    assert login.status_code == 200
    assert login.json()["token"]


def test_workout_generate_save_list_delete():
    gen = client.post(
        "/workouts/generate",
        json={
            "goal": "strength",
            "level": "intermediate",
            "equipment": "dumbbells",
            "days_per_week": 4,
            "focus": "Upper Power",
        },
    )
    assert gen.status_code == 200
    plan = gen.json()["plan"]
    assert len(plan["days"]) == 4

    save = client.post(
        "/workouts/",
        json={
            "user_email": "athlete@test.fit",
            "title": plan["title"],
            "goal": plan["goal"],
            "level": plan["level"],
            "equipment": plan["equipment"],
            "days_per_week": plan["days_per_week"],
            "plan": plan,
        },
    )
    assert save.status_code == 200
    plan_id = save.json()["id"]

    listing = client.get("/workouts/")
    assert listing.status_code == 200
    assert any(w["id"] == plan_id for w in listing.json()["workouts"])

    deleted = client.delete(f"/workouts/{plan_id}")
    assert deleted.status_code == 200


def test_diet_generate_save_and_delete():
    gen = client.post(
        "/diet/generate",
        json={
            "weight_kg": 78,
            "height_cm": 178,
            "age": 29,
            "sex": "male",
            "activity_level": "moderate",
            "goal": "fat_loss",
            "diet_type": "vegetarian",
            "variation": 1,
        },
    )
    assert gen.status_code == 200
    plan = gen.json()["plan"]
    assert len(plan["meals"]) == 4
    assert plan["targets"]["calories"] > 1200

    save = client.post(
        "/diet/",
        json={
            "user_email": "athlete@test.fit",
            "title": plan["title"],
            "goal": plan["goal"],
            "diet_type": plan["diet_type"],
            "calories": plan["targets"]["calories"],
            "protein_g": plan["targets"]["protein_g"],
            "carbs_g": plan["targets"]["carbs_g"],
            "fats_g": plan["targets"]["fats_g"],
            "plan": plan,
        },
    )
    assert save.status_code == 200
    diet_id = save.json()["id"]

    listing = client.get("/diet/")
    assert listing.status_code == 200
    assert any(d["id"] == diet_id for d in listing.json()["diets"])

    deleted = client.delete(f"/diet/{diet_id}")
    assert deleted.status_code == 200


def test_sessions_and_stats():
    create = client.post(
        "/sessions/",
        json={
            "user_id": "athlete@test.fit",
            "exercise": "Bench Press",
            "reps": 24,
            "sets": 4,
            "weight_kg": 85.0,
            "duration_min": 40,
            "score": 93,
            "notes": "Clean paused reps",
        },
    )
    assert create.status_code == 200
    sid = create.json()["session"]["id"]

    stats = client.get("/sessions/stats")
    assert stats.status_code == 200
    assert stats.json()["total_sessions"] >= 1
    assert stats.json()["current_streak_days"] >= 1

    deleted = client.delete(f"/sessions/{sid}")
    assert deleted.status_code == 200


def test_coach_chat_and_form_check():
    chat = client.post("/coach/chat", json={"message": "How do I improve my squat depth?"})
    assert chat.status_code == 200
    assert "reply" in chat.json()
    assert len(chat.json()["reply"]) > 40

    form = client.post(
        "/coach/form-check",
        json={
            "exercise": "Squat",
            "pain_or_issue": "tight hips and shallow depth",
            "knee_angle": 115,
            "torso_lean": 34,
        },
    )
    assert form.status_code == 200
    assert form.json()["form_score"] >= 60
    assert len(form.json()["checkpoints"]) >= 3
