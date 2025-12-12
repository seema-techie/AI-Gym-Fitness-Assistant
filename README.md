# AI Gym & Fitness Assistant (Easy MVP)

## What
A simple, easy-to-run MVP:
- Pose-based rep counter (MediaPipe in-browser)
- Diet calculator (backend)
- Habit predictor (heuristic)
- Chatbot (rule-based)
- Dashboard showing saved sessions

## Run backend
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

## Run frontend (Next.js)
cd frontend
npm install
npm run dev

## Quick demo (no backend)
Open `frontend/pages/workout.js` or use the `index.html` static MVP in /frontend/static_mvp

