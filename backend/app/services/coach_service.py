"""AI Fitness Coach & Form Check service with optional OpenAI/Gemini support and rich demo fallback."""

import httpx
from app.config import settings

_FORM_GUIDES = {
    "Squat": {
        "base_score": 88,
        "primary_muscles": ["Quadriceps", "Glutes", "Erector Spinae", "Core"],
        "checkpoints": [
            {"joint": "Foot & Ankle", "status": "pass", "cue": "Tripod foot pressure (heel, big toe, pinky toe) rooted into floor."},
            {"joint": "Knee Tracking", "status": "watch", "cue": "Push knees gently outward over 2nd/3rd toe; prevent inward valgus collapse."},
            {"joint": "Hip Depth & Spine", "status": "pass", "cue": "Maintain neutral ribcage-over-pelvis brace; hit hip crease at or below knee."},
        ],
        "common_faults": [
            {"fault": "Heels lifting at bottom", "fix": "Elevate heels on 2.5 kg plates or work ankle dorsiflexion before squats."},
            {"fault": "Chest pitching forward", "fix": "Slow down eccentric (3s), keep upper back tight, and brace core before descending."},
            {"fault": "Butt wink at deep bottom", "fix": "Stop depth 1-2 inches higher where pelvis stays neutral; widen stance slightly."},
        ],
        "warmup": ["90/90 Hip Switches (2x8)", "Ankle Wall Rocks (2x10/side)", "Goblet Squat Prying Hold (2x20s)"],
    },
    "Deadlift": {
        "base_score": 90,
        "primary_muscles": ["Hamstrings", "Glutes", "Lats", "Spinal Erectors"],
        "checkpoints": [
            {"joint": "Bar Path", "status": "pass", "cue": "Start bar directly over midfoot (~1 inch from shins) and drag straight up."},
            {"joint": "Lat Engagement", "status": "watch", "cue": "Pull slack out of the bar ('squeeze oranges in armpits') before breaking floor."},
            {"joint": "Lumbar Spine", "status": "pass", "cue": "Keep neck neutral and lower back flat—avoid yanking with rounded spine."},
        ],
        "common_faults": [
            {"fault": "Hips shooting up first", "fix": "Start with hips slightly higher and push floor away with quads rather than pulling with back."},
            {"fault": "Bar drifting forward", "fix": "Engage lats harder before lift-off and keep shins near vertical."},
            {"fault": "Hyperextending at lockout", "fix": "Finish by squeezing glutes into the bar, standing tall—no leaning back."},
        ],
        "warmup": ["Cat-Cow Thoracic Mobilization (2x8)", "Banded Good Mornings (2x12)", "Glute Bridges (2x12)"],
    },
    "Bench Press": {
        "base_score": 87,
        "primary_muscles": ["Pectorals", "Anterior Deltoids", "Triceps"],
        "checkpoints": [
            {"joint": "Scapular Set", "status": "pass", "cue": "Retract and depress shoulder blades into bench throughout every rep."},
            {"joint": "Elbow Angle", "status": "watch", "cue": "Tuck elbows ~45-60 degrees from torso—avoid flaring straight out at 90 degrees."},
            {"joint": "Wrist & Leg Drive", "status": "pass", "cue": "Stack wrists vertically over forearms; drive feet evenly into floor."},
        ],
        "common_faults": [
            {"fault": "Shoulder discomfort at bottom", "fix": "Touch bar slightly lower (sternum/nipple line) and tuck elbows 45 degrees."},
            {"fault": "Bouncing bar off chest", "fix": "Add a crisp 1-second pause on the chest to build stability off the bottom."},
            {"fault": "Hips lifting off bench", "fix": "Drive heels backward toward head rather than straight upward."},
        ],
        "warmup": ["Band Pull-Aparts (2x15)", "Scapular Push-Ups (2x12)", "Empty Bar Tempo Reps (2x8)"],
    },
    "Push-Up": {
        "base_score": 89,
        "primary_muscles": ["Chest", "Shoulders", "Triceps", "Core"],
        "checkpoints": [
            {"joint": "Plank Alignment", "status": "pass", "cue": "Squeeze glutes and quads so ear, shoulder, hip, and ankle form one straight line."},
            {"joint": "Elbow Path", "status": "watch", "cue": "Form an arrow shape (~45°), not a wide 'T' shape."},
            {"joint": "Full Range", "status": "pass", "cue": "Lower chest within 1 inch of floor and press to full scapular protraction."},
        ],
        "common_faults": [
            {"fault": "Lower back sagging", "fix": "Tuck pelvis slightly (posterior pelvic tilt) and brace abs before rep 1."},
            {"fault": "Half-reps / chin leading", "fix": "Keep gaze 6 inches ahead of hands and touch chest, not forehead."},
        ],
        "warmup": ["Wrist Circles (30s)", "Scapular Push-Ups (2x10)", "Dead Bug Core Activation (2x8/side)"],
    },
    "Overhead Press": {
        "base_score": 86,
        "primary_muscles": ["Anterior & Medial Delts", "Triceps", "Upper Chest", "Core"],
        "checkpoints": [
            {"joint": "Ribcage & Glutes", "status": "watch", "cue": "Lock ribs down and squeeze glutes to prevent excessive lower-back arch."},
            {"joint": "Forearm Verticality", "status": "pass", "cue": "Keep forearms vertical from front and side views at start position."},
            {"joint": "Lockout Window", "status": "pass", "cue": "Push head slightly forward once bar clears forehead so weight stacks over midfoot."},
        ],
        "common_faults": [
            {"fault": "Excessive lumbar arch", "fix": "Reduce weight 10%, stagger stance slightly or squeeze glutes maximally."},
            {"fault": "Bar looping forward", "fix": "Tuck chin slightly back at start and press straight vertically."},
        ],
        "warmup": ["Thoracic Foam Roll / Extensions (60s)", "Wall Slides (2x10)", "Band Dislocates (2x10)"],
    },
    "Plank": {
        "base_score": 91,
        "primary_muscles": ["Transverse Abdominis", "Rectus Abdominis", "Glutes", "Serratus"],
        "checkpoints": [
            {"joint": "Pelvis & Lumbar", "status": "pass", "cue": "Flatten lower back by tucking tailbone slightly and bracing as if expecting a tap."},
            {"joint": "Shoulders", "status": "pass", "cue": "Push forearms actively into floor so shoulder blades stay flush against ribs."},
            {"joint": "Breathing", "status": "watch", "cue": "Take steady nasal breaths without losing abdominal tension."},
        ],
        "common_faults": [
            {"fault": "Hips piking high or sagging", "fix": "Use shorter 20-30s maximal-tension holds instead of sloppy 2-minute holds."},
        ],
        "warmup": ["Cat-Cow (1x8)", "Glute Bridge Hold (2x20s)"],
    },
}


def _demo_coach_response(message: str, context: dict | None = None) -> str:
    msg = message.lower()

    if any(k in msg for k in ("squat", "depth", "knee", "deadlift", "bench", "form", "posture")):
        return (
            "### Biomechanics & Form Breakdown\n\n"
            "Here is a structured checklist to tighten your technique and eliminate energy leaks:\n\n"
            "| Phase | Key Cue | Common Mistake |\n"
            "|---|---|---|\n"
            "| **Setup** | Brace 360° into your belt/core & lock lats down | Loose upper back before initiating |\n"
            "| **Eccentric** | Control for 2–3 seconds along a balanced midfoot path | Dropping too fast and losing tension |\n"
            "| **Concentric** | Drive smoothly through the floor while maintaining posture | Hips or elbows shifting out of alignment |\n\n"
            "**Actionable Next Steps:**\n"
            "- Film 1 working set from a **45° front-side angle** and check bar path symmetry.\n"
            "- Use **paused reps** (2s pause at the hardest point) at 70% weight during your warm-up.\n"
            "- Visit the **Form Check** tab above to run a joint-by-joint checklist for your lift."
        )

    if any(k in msg for k in ("macro", "protein", "calorie", "diet", "cut", "fat loss", "bulk", "meal", "eat")):
        return (
            "### Nutrition & Macro Strategy\n\n"
            "Dialing in consistency beats extreme restriction. Use these evidence-based guidelines:\n\n"
            "| Goal | Daily Calorie Target | Protein Anchor | Expected Pace |\n"
            "|---|---|---|---|\n"
            "| **Fat Loss (Cut)** | TDEE − 350 to 500 kcal | 1.8–2.2 g / kg bodyweight | 0.4–0.7 kg / week |\n"
            "| **Lean Muscle Gain** | TDEE + 250 to 350 kcal | 1.6–2.0 g / kg bodyweight | 0.2–0.35 kg / week |\n"
            "| **Recomposition** | Maintenance (±100 kcal) | 2.0–2.2 g / kg bodyweight | Steady strength gains |\n\n"
            "**Quick Wins Today:**\n"
            "- Anchor every meal around **30–45 g protein** and a high-fiber carb or vegetable.\n"
            "- Hit **8,000–10,000 daily steps** to keep energy expenditure predictable.\n"
            "- Open **Diet & Macros** in the sidebar to compute your exact TDEE and generate a custom 4-meal plan."
        )

    if any(k in msg for k in ("split", "program", "workout", "ppl", "upper", "plan", "hypertrophy", "strength", "plateau")):
        return (
            "### Programming & Progressive Overload Guide\n\n"
            "To break plateaus and add lean muscle cleanly, match your split to your weekly schedule:\n\n"
            "| Weekly Days | Recommended Split | Target Weekly Sets / Muscle |\n"
            "|---|---|---|\n"
            "| **3 Days** | Full Body or Push / Pull / Legs | 10–12 sets |\n"
            "| **4 Days** | Upper / Lower (2x each) | 12–16 sets |\n"
            "| **5–6 Days** | Push / Pull / Legs + Conditioning | 14–18 sets |\n\n"
            "**Double-Progression Rule:**\n"
            "1. Pick a rep window (e.g., **3 × 8–12 reps**).\n"
            "2. Keep the weight constant until all 3 sets reach **12 clean reps**.\n"
            "3. Increase weight by **2.5–5 kg** next session and rebuild from 8 reps.\n\n"
            "Head to **Workout Planner** to auto-generate a personalized split matched to your equipment."
        )

    if any(k in msg for k in ("sleep", "recover", "sore", "deload", "tired", "rest")):
        return (
            "### Recovery & Deload Protocol\n\n"
            "Training provides the stimulus—sleep and recovery build the muscle:\n\n"
            "- **Sleep Floor:** Aim for **7.5–8.5 hours**; under 6 hours sharply reduces protein synthesis and strength output.\n"
            "- **Hydration & Electrolytes:** Target ~35–40 ml water per kg bodyweight plus sodium/potassium around training.\n"
            "- **When to Deload:** Every 5–7 weeks (or if bar speed & motivation drop for 2+ sessions), cut working sets by **40%** while keeping weight moderate."
        )

    return (
        "### AI Coach Training Summary\n\n"
        f"Here is a practical game plan tailored to your question (*\"{message.strip()}\"*):\n\n"
        "| Pillar | Today's Focus | Target |\n"
        "|---|---|---|\n"
        "| **Training** | Prioritize 1–2 compound lifts first, then isolation work | 45–60 min, RPE 8 |\n"
        "| **Nutrition** | Hit your daily protein target split across 3–4 meals | 1.8–2.2 g/kg protein |\n"
        "| **Tracking** | Log reps, weight, and form score after your top set | Beat last week by +1 rep |\n\n"
        "**Try asking me:**\n"
        "- *\"Build a 4-day Upper/Lower hypertrophy plan\"*\n"
        "- *\"How do I fix knee cave during barbell squats?\"*\n"
        "- *\"What macros should I eat for lean fat loss?\"*"
    )


async def ask_coach(message: str, history: list[dict] | None = None, context: dict | None = None) -> dict:
    provider = settings.LLM_PROVIDER
    system_prompt = (
        "You are an elite, evidence-based AI Gym & Fitness Coach. "
        "Respond concisely using clean Markdown headings, bullet lists, and Markdown tables when helpful. "
        "Avoid walls of text. Give safe, actionable exercise, nutrition, and recovery advice."
    )

    # Attempt OpenAI if configured
    if provider == "openai" and settings.OPENAI_API_KEY:
        try:
            msgs = [{"role": "system", "content": system_prompt}]
            for h in (history or [])[-6:]:
                role = "assistant" if h.get("role") in ("assistant", "bot") else "user"
                msgs.append({"role": role, "content": str(h.get("text", ""))})
            msgs.append({"role": "user", "content": message})

            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                    json={"model": settings.OPENAI_MODEL, "messages": msgs, "temperature": 0.6},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    reply = data["choices"][0]["message"]["content"]
                    return {"reply": reply, "mode": "live_openai", "notice": None}
                notice = f"OpenAI API returned {resp.status_code}; switched to Demo Coach."
        except Exception:
            notice = "Live OpenAI request timed out or failed; switched to Demo Coach."
        return {"reply": _demo_coach_response(message, context), "mode": "demo_fallback", "notice": notice}

    # Attempt Gemini if configured
    if provider == "gemini" and settings.GEMINI_API_KEY:
        try:
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
            )
            payload = {
                "contents": [{"parts": [{"text": f"{system_prompt}\n\nUser: {message}"}]}]
            }
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    reply = data["candidates"][0]["content"]["parts"][0]["text"]
                    return {"reply": reply, "mode": "live_gemini", "notice": None}
                notice = f"Gemini API returned {resp.status_code}; switched to Demo Coach."
        except Exception:
            notice = "Live Gemini request timed out or failed; switched to Demo Coach."
        return {"reply": _demo_coach_response(message, context), "mode": "demo_fallback", "notice": notice}

    return {
        "reply": _demo_coach_response(message, context),
        "mode": "demo",
        "notice": "Demo Coach active (add OPENAI_API_KEY or GEMINI_API_KEY in .env for live LLM responses).",
    }


def analyze_form(
    exercise: str,
    pain_or_issue: str = "",
    experience: str = "intermediate",
    knee_angle: int | None = None,
    torso_lean: int | None = None,
) -> dict:
    guide = _FORM_GUIDES.get(exercise, _FORM_GUIDES["Squat"])
    score = guide["base_score"]
    personalized_cues = []

    issue_lower = (pain_or_issue or "").lower()
    if issue_lower:
        if "knee" in issue_lower:
            score -= 6
            personalized_cues.append("Knee note detected: Focus on pushing knees slightly out over the 2nd/3rd toe and control eccentric speed (3s down).")
        if "back" in issue_lower or "lumbar" in issue_lower:
            score -= 8
            personalized_cues.append("Lower back note detected: Reduce load 10–15%, brace ribs down before each rep, and avoid rounding at bottom range.")
        if "shoulder" in issue_lower:
            score -= 7
            personalized_cues.append("Shoulder note detected: Tuck elbows ~45° instead of flaring wide, and retract/depress scapulae first.")
        if "depth" in issue_lower or "tight" in issue_lower:
            score -= 4
            personalized_cues.append("Mobility note detected: Spend 3 minutes on hip/ankle prep or elevate heels slightly before working sets.")

    if knee_angle is not None:
        if exercise == "Squat" and knee_angle > 110:
            score -= 7
            personalized_cues.append(f"Observed knee angle ({knee_angle}°) indicates shallow depth—aim for ~90° or hip crease below knee.")
        elif exercise == "Squat" and knee_angle <= 95:
            score += 4
            personalized_cues.append(f"Great depth ({knee_angle}° knee flexion) for full quad and glute recruitment.")

    if torso_lean is not None:
        if torso_lean > 45:
            score -= 6
            personalized_cues.append(f"Torso lean ({torso_lean}°) is high—cue chest proud and strengthen quads/upper back.")
        elif torso_lean <= 35:
            score += 2
            personalized_cues.append(f"Balanced torso angle ({torso_lean}°) keeping load centered over midfoot.")

    if not personalized_cues:
        personalized_cues.append(
            f"Form profile looks solid for an {experience} lifter. Focus on consistent tempo and 1–2 reps in reserve (RIR)."
        )

    return {
        "exercise": exercise,
        "form_score": max(60, min(99, score)),
        "primary_muscles": guide["primary_muscles"],
        "checkpoints": guide["checkpoints"],
        "common_faults": guide["common_faults"],
        "warmup": guide["warmup"],
        "personalized_cues": personalized_cues,
    }
