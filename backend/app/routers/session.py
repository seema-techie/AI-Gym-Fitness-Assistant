from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.database import get_conn

router = APIRouter()


class SessionLog(BaseModel):
    user_id: str = "demo@aigym.fit"
    exercise: str = Field(default="Full Body Workout", min_length=1, max_length=120)
    reps: int = Field(default=0, ge=0)
    sets: int = Field(default=1, ge=1)
    weight_kg: float = Field(default=0.0, ge=0)
    duration_min: int = Field(default=30, ge=1)
    score: int = Field(default=85, ge=0, le=100)
    notes: str = ""
    timestamp: str | None = None


@router.post("/")
def log_session(item: SessionLog):
    ts = item.timestamp or datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO sessions (user_id, exercise, reps, sets, weight_kg, duration_min, score, notes, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item.user_id.strip() or "demo@aigym.fit",
                item.exercise.strip(),
                item.reps,
                item.sets,
                item.weight_kg,
                item.duration_min,
                item.score,
                item.notes.strip(),
                ts,
            ),
        )
        new_id = cur.lastrowid
    return {
        "message": "Session logged successfully",
        "session": {
            "id": new_id,
            "user_id": item.user_id,
            "exercise": item.exercise,
            "reps": item.reps,
            "sets": item.sets,
            "weight_kg": item.weight_kg,
            "duration_min": item.duration_min,
            "score": item.score,
            "notes": item.notes,
            "timestamp": ts,
        },
    }


@router.get("/")
def get_sessions():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, user_id, exercise, reps, sets, weight_kg, duration_min, score, notes, timestamp "
            "FROM sessions ORDER BY timestamp DESC, id DESC"
        ).fetchall()
    sessions = [dict(r) for r in rows]
    return {"sessions": sessions}


@router.delete("/{session_id}")
def delete_session(session_id: int):
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM sessions WHERE id = ?", (session_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted"}


@router.get("/stats")
def get_session_stats():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, user_id, exercise, reps, sets, weight_kg, duration_min, score, timestamp FROM sessions"
        ).fetchall()

    sessions = [dict(r) for r in rows]
    total_sessions = len(sessions)
    total_reps = sum(int(s["reps"] or 0) for s in sessions)
    total_minutes = sum(int(s["duration_min"] or 0) for s in sessions)
    total_volume_kg = round(
        sum(float(s["weight_kg"] or 0) * int(s["reps"] or 0) for s in sessions), 1
    )
    avg_score = round(
        sum(int(s["score"] or 0) for s in sessions) / total_sessions, 1
    ) if total_sessions else 0
    best_score = max((int(s["score"] or 0) for s in sessions), default=0)

    # Calculate consecutive active day streak ending today or yesterday
    day_set = set()
    for s in sessions:
        try:
            d = datetime.fromisoformat(s["timestamp"].replace("Z", "+00:00")).date()
            day_set.add(d)
        except Exception:
            pass

    today = datetime.now(timezone.utc).date()
    streak = 0
    cursor = today if today in day_set else today - timedelta(days=1)
    while cursor in day_set:
        streak += 1
        cursor -= timedelta(days=1)

    # Personal Records per exercise (highest weight, or highest reps if bodyweight)
    prs: dict[str, dict] = {}
    for s in sessions:
        ex = s["exercise"]
        w = float(s["weight_kg"] or 0)
        reps = int(s["reps"] or 0)
        prev = prs.get(ex)
        if prev is None or (w > prev["weight_kg"]) or (w == prev["weight_kg"] and reps > prev["reps"]):
            prs[ex] = {
                "exercise": ex,
                "weight_kg": w,
                "reps": reps,
                "score": int(s["score"] or 0),
                "timestamp": s["timestamp"],
            }

    pr_list = sorted(prs.values(), key=lambda x: (x["weight_kg"], x["reps"]), reverse=True)[:6]

    return {
        "total_sessions": total_sessions,
        "total_reps": total_reps,
        "total_minutes": total_minutes,
        "total_volume_kg": total_volume_kg,
        "avg_score": avg_score,
        "best_score": best_score,
        "current_streak_days": streak,
        "personal_records": pr_list,
    }
