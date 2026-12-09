import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from app.config import settings
from app.utils import hash_password

STORAGE_MODE = "sqlite"
_mongo_db = None


def _try_init_mongo():
    global STORAGE_MODE, _mongo_db
    if not settings.MONGO_URI:
        return
    try:
        from pymongo import MongoClient

        client = MongoClient(settings.MONGO_URI, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        _mongo_db = client.get_default_database() or client["fitness_db"]
        STORAGE_MODE = "mongodb"
    except Exception:
        STORAGE_MODE = "sqlite"
        _mongo_db = None


def get_db_path() -> Path:
    path = Path(settings.SQLITE_DB_PATH)
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


@contextmanager
def get_conn():
    conn = sqlite3.connect(str(get_db_path()), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db(seed: bool = True):
    _try_init_mongo()
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS workout_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL DEFAULT 'demo@aigym.fit',
                title TEXT NOT NULL,
                goal TEXT NOT NULL,
                level TEXT NOT NULL,
                equipment TEXT NOT NULL,
                days_per_week INTEGER NOT NULL,
                plan_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS diet_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL DEFAULT 'demo@aigym.fit',
                title TEXT NOT NULL,
                goal TEXT NOT NULL,
                diet_type TEXT NOT NULL,
                calories INTEGER NOT NULL,
                protein_g INTEGER NOT NULL,
                carbs_g INTEGER NOT NULL,
                fats_g INTEGER NOT NULL,
                plan_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                exercise TEXT NOT NULL,
                reps INTEGER NOT NULL DEFAULT 0,
                sets INTEGER NOT NULL DEFAULT 1,
                weight_kg REAL NOT NULL DEFAULT 0,
                duration_min INTEGER NOT NULL DEFAULT 25,
                score INTEGER NOT NULL DEFAULT 85,
                notes TEXT NOT NULL DEFAULT '',
                timestamp TEXT NOT NULL
            );
            """
        )

        if seed:
            _seed_initial_data(conn)


def _seed_initial_data(conn: sqlite3.Connection):
    now = datetime.now(timezone.utc)

    # Seed demo user if none exists
    user_count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    if user_count == 0:
        conn.execute(
            "INSERT INTO users (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            ("Alex Mercer", "demo@aigym.fit", hash_password("DemoPass123!"), now.isoformat()),
        )

    # Seed workout sessions over the past 10 days if empty
    session_count = conn.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]
    if session_count == 0:
        starter_sessions = [
            ("demo@aigym.fit", "Barbell Back Squat", 24, 4, 100.0, 42, 92, "Deep control, paused bottom reps", (now - timedelta(days=9)).isoformat()),
            ("demo@aigym.fit", "Incline Dumbbell Press", 32, 4, 30.0, 35, 89, "2s eccentric tempo", (now - timedelta(days=7)).isoformat()),
            ("demo@aigym.fit", "Romanian Deadlift", 30, 3, 95.0, 38, 91, "Strong hinge, neutral spine", (now - timedelta(days=5)).isoformat()),
            ("demo@aigym.fit", "Weighted Pull-Ups", 28, 4, 10.0, 30, 94, "Full ROM chest-to-bar", (now - timedelta(days=3)).isoformat()),
            ("demo@aigym.fit", "Barbell Back Squat", 25, 5, 105.0, 48, 95, "New 5x5 PR!", (now - timedelta(days=1)).isoformat()),
            ("demo@aigym.fit", "HIIT Kettlebell & Core", 60, 4, 16.0, 25, 90, "Crisp conditioning finisher", now.isoformat()),
        ]
        conn.executemany(
            """
            INSERT INTO sessions (user_id, exercise, reps, sets, weight_kg, duration_min, score, notes, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            starter_sessions,
        )

    # Seed starter workout plan if empty
    workout_count = conn.execute("SELECT COUNT(*) FROM workout_plans").fetchone()[0]
    if workout_count == 0:
        from app.services.fitness_engine import generate_workout_plan

        starter_plan = generate_workout_plan(
            goal="muscle_gain",
            level="intermediate",
            equipment="full_gym",
            days_per_week=4,
            focus="Balanced Hypertrophy",
        )
        conn.execute(
            """
            INSERT INTO workout_plans (user_email, title, goal, level, equipment, days_per_week, plan_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "demo@aigym.fit",
                starter_plan["title"],
                "muscle_gain",
                "intermediate",
                "full_gym",
                4,
                json.dumps(starter_plan),
                now.isoformat(),
            ),
        )

    # Seed starter diet plan if empty
    diet_count = conn.execute("SELECT COUNT(*) FROM diet_plans").fetchone()[0]
    if diet_count == 0:
        from app.services.fitness_engine import generate_diet_plan

        starter_diet = generate_diet_plan(
            weight_kg=75,
            height_cm=176,
            age=27,
            sex="male",
            activity_level="moderate",
            goal="muscle_gain",
            diet_type="high_protein",
        )
        conn.execute(
            """
            INSERT INTO diet_plans (user_email, title, goal, diet_type, calories, protein_g, carbs_g, fats_g, plan_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "demo@aigym.fit",
                starter_diet["title"],
                "muscle_gain",
                "high_protein",
                starter_diet["targets"]["calories"],
                starter_diet["targets"]["protein_g"],
                starter_diet["targets"]["carbs_g"],
                starter_diet["targets"]["fats_g"],
                json.dumps(starter_diet),
                now.isoformat(),
            ),
        )


def get_storage_status() -> str:
    return STORAGE_MODE
