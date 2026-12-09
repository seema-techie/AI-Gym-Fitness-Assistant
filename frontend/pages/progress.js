import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { api, readLocal, writeLocal } from "../lib/api";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";
import { FaTrophy, FaTrash, FaPlus, FaSearch, FaFire } from "react-icons/fa";

export default function ProgressTracker() {
  const { user } = useApp();
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [exercise, setExercise] = useState("Deadlift");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("15");
  const [weightKg, setWeightKg] = useState("110");
  const [durationMin, setDurationMin] = useState("45");
  const [score, setScore] = useState("92");
  const [notes, setNotes] = useState("");

  const loadProgress = async () => {
    setLoading(true);
    try {
      const [sRes, stRes] = await Promise.all([
        api.get("/sessions/"),
        api.get("/sessions/stats"),
      ]);
      const list = sRes.data?.sessions || [];
      setSessions(list);
      setStats(stRes.data || null);
      writeLocal("aigym_sessions", list);
    } catch {
      setSessions(readLocal("aigym_sessions", []));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);

  const handleLog = async (e) => {
    e.preventDefault();
    if (!exercise.trim()) {
      toast.error("Exercise name is required");
      return;
    }
    const payload = {
      user_id: user?.email || "demo@aigym.fit",
      exercise: exercise.trim(),
      sets: Number(sets || 1),
      reps: Number(reps || 0),
      weight_kg: Number(weightKg || 0),
      duration_min: Number(durationMin || 25),
      score: Math.min(100, Math.max(0, Number(score || 85))),
      notes: notes.trim(),
    };

    try {
      await api.post("/sessions/", payload);
      toast.success("Session & PR check saved!");
      setNotes("");
      loadProgress();
    } catch {
      const localItem = { ...payload, id: Date.now(), timestamp: new Date().toISOString() };
      const updated = [localItem, ...sessions];
      setSessions(updated);
      writeLocal("aigym_sessions", updated);
      toast.success("Saved locally");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/sessions/${id}`);
      toast.success("Session deleted");
      loadProgress();
    } catch {
      const updated = sessions.filter((s) => s.id !== id);
      setSessions(updated);
      writeLocal("aigym_sessions", updated);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.exercise?.toLowerCase().includes(q) ||
        s.notes?.toLowerCase().includes(q)
    );
  }, [sessions, search]);

  return (
    <Layout
      title="Progress & PR Tracker"
      subtitle="Log workouts, monitor personal records, and maintain your training streak"
    >
      <section className="kpi-grid" style={{ marginBottom: 22 }}>
        <div className="card">
          <div className="stat-label">Streak</div>
          <div className="stat-value mono"><FaFire style={{ color: "var(--accent-amber)" }} /> {stats?.current_streak_days || 0}d</div>
        </div>
        <div className="card">
          <div className="stat-label">Total Time Trained</div>
          <div className="stat-value mono">{stats?.total_minutes || 0} min</div>
        </div>
        <div className="card">
          <div className="stat-label">Cumulative Volume</div>
          <div className="stat-value mono">{Number(stats?.total_volume_kg || 0).toLocaleString()} kg</div>
        </div>
        <div className="card">
          <div className="stat-label">Average Form</div>
          <div className="stat-value mono">{stats?.avg_score || 0}%</div>
        </div>
      </section>

      <div className="split-layout-left">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <form className="card" onSubmit={handleLog}>
            <div className="card-header">
              <h3 className="card-title">Log Workout Session</h3>
              <span className="badge badge-emerald"><FaPlus /> New Entry</span>
            </div>

            <div className="form-group">
              <label className="form-label">Exercise / Split</label>
              <input
                className="input"
                value={exercise}
                onChange={(e) => setExercise(e.target.value)}
              />
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Sets</label>
                <input className="input" type="number" min="1" value={sets} onChange={(e) => setSets(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Total Reps</label>
                <input className="input" type="number" min="0" value={reps} onChange={(e) => setReps(e.target.value)} />
              </div>
            </div>

            <div className="grid-3" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="input" type="number" min="0" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Duration (m)</label>
                <input className="input" type="number" min="1" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Form Score</label>
                <input className="input" type="number" min="0" max="100" value={score} onChange={(e) => setScore(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Session Notes</label>
              <input
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Top set RPE 8.5, felt strong"
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit">
              Save Session
            </button>
          </form>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Personal Records (PRs)</h3>
              <span className="badge badge-amber"><FaTrophy /> Top Lifts</span>
            </div>
            {!stats?.personal_records?.length ? (
              <div className="empty-state">Log weighted exercises to unlock PR cards.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {stats.personal_records.map((pr, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: "var(--bg)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <strong>{pr.exercise}</strong>
                      <div className="stat-sub">{pr.reps} reps • Form {pr.score}%</div>
                    </div>
                    <span className="badge badge-emerald mono">
                      {pr.weight_kg > 0 ? `${pr.weight_kg} kg` : "Bodyweight"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header" style={{ flexWrap: "wrap" }}>
            <h3 className="card-title">Workout History</h3>
            <div style={{ position: "relative", minWidth: 220 }}>
              <FaSearch
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                  fontSize: 13,
                }}
              />
              <input
                className="input"
                style={{ paddingLeft: 34 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by exercise or note..."
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="skeleton" />
              <div className="skeleton" />
              <div className="skeleton" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">No matching workout sessions found.</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Exercise</th>
                    <th>Sets × Reps</th>
                    <th>Weight</th>
                    <th>Form</th>
                    <th>Date</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.exercise}</strong>
                        {s.notes && <div className="stat-sub">{s.notes}</div>}
                      </td>
                      <td className="mono">{s.sets || 1} × {s.reps}</td>
                      <td className="mono">{s.weight_kg > 0 ? `${s.weight_kg} kg` : "BW"}</td>
                      <td>
                        <span className={`badge ${s.score >= 90 ? "badge-emerald" : "badge-cyan"}`}>
                          {s.score}%
                        </span>
                      </td>
                      <td className="stat-sub">
                        {s.timestamp ? new Date(s.timestamp).toLocaleDateString() : "-"}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleDelete(s.id)}
                          aria-label="Delete session"
                        >
                          <FaTrash size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
