# APEX AI — Gym & Fitness Assistant

A full-stack AI-powered fitness platform featuring personalized workout split generation, BMR/TDEE macro & meal planning, an interactive AI Fitness Coach & Form Analyzer, and workout/PR progress tracking.

---

## Core Features

- **Performance Dashboard (`/`):** Tracks consecutive active training streaks, total volume (`kg × reps`), form scores, 14-day workload & rep charts, active workout/diet blueprints, and quick-log workout entry.
- **Personalized Workout Planner (`/workout`):** Generates multi-day splits (2–6 days/week) tailored to goal (`Fat Loss`, `Muscle Gain`, `Strength`, `Endurance`), experience level, and available equipment (`Full Gym`, `Dumbbells`, `Home Gym`, `Bodyweight`), complete with an interactive rest timer, exercise checklist, and plan persistence.
- **Diet & Macro Planner (`/diet`):** Computes Mifflin-St Jeor BMR/TDEE and macro splits (`Protein`, `Carbs`, `Fats`, hydration, fiber) with Recharts macro visuals and customizable 4-meal daily plans (`Balanced`, `High Protein`, `Vegetarian`, `Vegan`, `Keto`) with meal-swap support.
- **AI Coach & Form Check (`/chatbot`):**
  - **AI Fitness Coach:** Conversational coach with quick-action prompts and formatted Markdown tables/lists. Supports OpenAI or Gemini API keys via `.env` and includes a built-in structured Demo Coach fallback.
  - **Posture & Form Check:** Joint-by-joint biomechanics diagnostics, fault corrections, and pre-lift warm-up drills for Squat, Deadlift, Bench Press, Push-Up, Overhead Press, and Plank.
- **Progress & PR Tracker (`/progress`):** Full workout session logger, automated Personal Records (PR) leaderboard, searchable session history, and SQLite + `localStorage` resilience.
- **Responsive Dark/Light UI:** Athletic dark-first theme with a persistent light/dark mode toggle, collapsible desktop sidebar, and mobile drawer + bottom navigation bar.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js (Pages Router), React 18, Axios, Recharts, Framer Motion, React Icons, React Hot Toast |
| **Backend** | Python 3.10+, FastAPI, Pydantic, Uvicorn, PyJWT, Passlib/Bcrypt, HTTPX |
| **Storage** | Local SQLite (`backend/fitness.db`) zero-config default, with optional MongoDB (`MONGO_URI`) |
| **AI Integration** | Optional OpenAI / Google Gemini via `.env`, with built-in structured Demo Coach fallback |

---

## Project Structure

```text
AI-Gym-Fitness-Assistant-main/
├── .env.example                 # Root environment template
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint & health endpoint
│   │   ├── config.py            # Environment & API settings
│   │   ├── database.py          # SQLite schema + optional MongoDB + starter seed
│   │   ├── utils.py             # Password hashing & JWT helpers
│   │   ├── services/
│   │   │   ├── fitness_engine.py # Workout split & nutrition/macro engines
│   │   │   └── coach_service.py  # AI Coach (OpenAI/Gemini + Demo fallback) & Form Check
│   │   └── routers/             # /auth, /workouts, /diet, /sessions, /coach, /behavior
│   └── tests/
│       └── test_api.py          # FastAPI TestClient smoke tests
└── frontend/
    ├── .env.example
    ├── package.json
    ├── context/AppContext.js    # Theme, Auth, and API status state
    ├── lib/api.js               # Axios client & localStorage fallback helpers
    ├── components/              # Layout, Sidebar, Header, MarkdownRenderer
    └── pages/                   # /, /workout, /diet, /chatbot, /progress, /login, /signup
```

---

## Local Setup & Run Instructions

### 1. Configure Environment Variables (Optional)
The app works out-of-the-box with local SQLite and the built-in Demo AI Coach. To use a live LLM or custom secrets:

```bash
cp .env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` if you want to enable `LLM_PROVIDER=openai` or `LLM_PROVIDER=gemini` with your API key.

### 2. Start the Backend (FastAPI on `:8000`)

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive API docs will be available at `http://127.0.0.1:8000/docs`.

### 3. Start the Frontend (Next.js on `:3000`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Running Tests & Production Build

### Backend Tests
```bash
cd backend
venv\Scripts\python.exe -m pytest -v
```

### Frontend Build
```bash
cd frontend
npm run build
```
