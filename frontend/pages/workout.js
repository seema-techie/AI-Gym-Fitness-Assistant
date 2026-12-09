import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api, readLocal, writeLocal } from "../lib/api";
import { useApp } from "../context/AppContext";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaDumbbell,
  FaClock,
  FaBookmark,
  FaTrash,
  FaPlay,
  FaCheckCircle,
  FaStop,
} from "react-icons/fa";

export default function WorkoutPlanner() {
  const { user } = useApp();
  const [goal, setGoal] = useState("muscle_gain");
  const [level, setLevel] = useState("intermediate");
  const [equipment, setEquipment] = useState("full_gym");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [focus, setFocus] = useState("");

  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState(null);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [savedPlans, setSavedPlans] = useState([]);
  const [completedExercises, setCompletedExercises] = useState({});
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const fetchSavedPlans = async () => {
    try {
      const res = await api.get("/workouts/");
      const list = res.data?.workouts || [];
      setSavedPlans(list);
      writeLocal("aigym_workouts", list);
      if (!plan && list.length > 0 && list[0].plan?.days) {
        setPlan(list[0].plan);
      }
    } catch {
      const cached = readLocal("aigym_workouts", []);
      setSavedPlans(cached);
    }
  };

  useEffect(() => {
    fetchSavedPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSec <= 0) {
      setTimerRunning(false);
      toast.success("Rest complete — next set!");
      return;
    }
    const id = setTimeout(() => setTimerSec((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [timerRunning, timerSec]);

  const handleGenerate = async (e) => {
    e?.preventDefault();
    setGenerating(true);
    try {
      const res = await api.post("/workouts/generate", {
        goal,
        level,
        equipment,
        days_per_week: Number(daysPerWeek),
        focus,
      });
      setPlan(res.data.plan);
      setActiveDayIdx(0);
      setCompletedExercises({});
      toast.success("Custom workout split generated!");
    } catch {
      toast.error("Could not reach API to generate split");
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!plan) return;
    try {
      await api.post("/workouts/", {
        user_email: user?.email || "demo@aigym.fit",
        title: plan.title,
        goal: plan.goal,
        level: plan.level,
        equipment: plan.equipment,
        days_per_week: plan.days_per_week,
        plan,
      });
      toast.success("Workout split saved!");
      fetchSavedPlans();
    } catch {
      const localItem = {
        id: Date.now(),
        title: plan.title,
        goal: plan.goal,
        level: plan.level,
        equipment: plan.equipment,
        days_per_week: plan.days_per_week,
        plan,
      };
      const updated = [localItem, ...savedPlans];
      setSavedPlans(updated);
      writeLocal("aigym_workouts", updated);
      toast.success("Saved locally");
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await api.delete(`/workouts/${id}`);
      toast.success("Deleted saved split");
      fetchSavedPlans();
    } catch {
      const updated = savedPlans.filter((p) => p.id !== id);
      setSavedPlans(updated);
      writeLocal("aigym_workouts", updated);
    }
  };

  const startRestTimer = (seconds) => {
    setTimerSec(seconds);
    setTimerRunning(true);
  };

  const toggleExerciseDone = (exName) => {
    const key = `${activeDayIdx}-${exName}`;
    setCompletedExercises((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const logActiveDay = async () => {
    if (!plan) return;
    const currentDay = plan.days[activeDayIdx];
    const totalSets = currentDay.exercises.reduce((a, e) => a + e.sets, 0);
    try {
      await api.post("/sessions/", {
        user_id: user?.email || "demo@aigym.fit",
        exercise: currentDay.name,
        sets: totalSets,
        reps: totalSets * 10,
        weight_kg: equipment === "bodyweight" ? 0 : 60,
        duration_min: currentDay.estimated_minutes,
        score: 92,
        notes: `Completed ${plan.title}`,
      });
      toast.success(`Logged "${currentDay.name}" to Progress Tracker!`);
    } catch {
      toast.error("Failed to log workout session");
    }
  };

  const currentDay = plan?.days?.[activeDayIdx];

  return (
    <Layout
      title="Workout Planner"
      subtitle="AI-tailored training splits matched to your goal, equipment, and schedule"
    >
      <div className="split-layout-left">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <form className="card" onSubmit={handleGenerate}>
            <div className="card-header">
              <h3 className="card-title">Split Generator</h3>
              <span className="badge badge-emerald"><FaDumbbell /> Custom</span>
            </div>

            <div className="form-group">
              <label className="form-label">Primary Goal</label>
              <select className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="muscle_gain">Muscle Gain (Hypertrophy)</option>
                <option value="fat_loss">Fat Loss & Conditioning</option>
                <option value="strength">Max Strength</option>
                <option value="endurance">Athletic Endurance</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">Beginner (0–1 yr)</option>
                <option value="intermediate">Intermediate (1–3 yrs)</option>
                <option value="advanced">Advanced (3+ yrs)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Available Equipment</label>
              <select className="select" value={equipment} onChange={(e) => setEquipment(e.target.value)}>
                <option value="full_gym">Full Commercial Gym</option>
                <option value="dumbbells">Dumbbells Only</option>
                <option value="home_gym">Home Gym (Bands + DB/Pull-Up)</option>
                <option value="bodyweight">Bodyweight Only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Training Days / Week: <strong className="mono">{daysPerWeek} days</strong></label>
              <input
                type="range"
                min="2"
                max="6"
                value={daysPerWeek}
                onChange={(e) => setDaysPerWeek(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Optional Focus Note</label>
              <input
                className="input"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                placeholder="e.g., Upper Chest & Glutes"
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={generating}>
              {generating ? "Generating Split..." : "Generate Weekly Split"}
            </button>
          </form>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Saved Splits</h3>
              <span className="badge badge-muted">{savedPlans.length}</span>
            </div>
            {savedPlans.length === 0 ? (
              <div className="empty-state">No saved plans yet.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {savedPlans.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: "var(--bg)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{ cursor: "pointer", flex: 1 }}
                      onClick={() => {
                        if (item.plan?.days) {
                          setPlan(item.plan);
                          setActiveDayIdx(0);
                          toast.success(`Loaded ${item.title}`);
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{item.title}</div>
                      <div className="stat-sub">
                        {item.days_per_week}d/wk • {item.equipment.replace("_", " ")}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeletePlan(item.id)}
                      aria-label="Delete workout plan"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {!plan ? (
            <div className="card empty-state">
              Configure your goal and equipment on the left, then click{" "}
              <strong>Generate Weekly Split</strong>.
            </div>
          ) : (
            <motion.div
              key={plan.title}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <div className="card-header" style={{ flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                    <span className="badge badge-emerald">{plan.split_badge}</span>
                    <span className="badge badge-cyan">{plan.weekly_sets} weekly sets</span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{plan.title}</h2>
                  <p className="page-subtitle" style={{ marginTop: 4 }}>{plan.overview}</p>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleSavePlan}>
                    <FaBookmark /> Save Split
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={logActiveDay}>
                    <FaCheckCircle /> Log Day {activeDayIdx + 1}
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "var(--accent-soft)",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                <strong>Progression Rule:</strong> {plan.progression_rule}
              </div>

              {timerRunning && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: "rgba(6, 182, 212, 0.14)",
                    border: "1px solid rgba(6, 182, 212, 0.4)",
                    marginBottom: 16,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>
                    <FaClock /> Rest Timer: <span className="mono">{timerSec}s</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setTimerRunning(false)}
                  >
                    <FaStop /> Stop
                  </button>
                </div>
              )}

              <div className="tabs">
                {plan.days.map((d, idx) => (
                  <button
                    key={d.day}
                    type="button"
                    className={`tab-btn ${activeDayIdx === idx ? "active" : ""}`}
                    onClick={() => setActiveDayIdx(idx)}
                  >
                    Day {d.day}
                  </button>
                ))}
              </div>

              {currentDay && (
                <div>
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">{currentDay.name}</h3>
                      <div className="stat-sub">
                        Est. {currentDay.estimated_minutes} min • {currentDay.exercises.length} exercises
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {currentDay.exercises.map((ex, idx) => {
                      const done = !!completedExercises[`${activeDayIdx}-${ex.name}`];
                      return (
                        <div
                          key={idx}
                          style={{
                            padding: 14,
                            borderRadius: 14,
                            background: "var(--bg)",
                            border: `1px solid ${done ? "var(--accent)" : "var(--border)"}`,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 14,
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ flex: 1, minWidth: 220 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                              <strong style={{ fontSize: 15, textDecoration: done ? "line-through" : "none" }}>
                                {idx + 1}. {ex.name}
                              </strong>
                              <span className="badge badge-muted">{ex.muscle_group}</span>
                            </div>
                            <div className="stat-sub" style={{ marginTop: 6 }}>{ex.notes}</div>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span className="badge badge-emerald mono">
                              {ex.sets} × {ex.reps}
                            </span>
                            <span className="badge badge-cyan mono">RPE {ex.rpe}</span>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => startRestTimer(ex.rest_sec)}
                            >
                              <FaPlay size={10} /> {ex.rest_sec}s
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${done ? "btn-primary" : "btn-secondary"}`}
                              onClick={() => toggleExerciseDone(ex.name)}
                            >
                              <FaCheckCircle /> {done ? "Done" : "Check"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}
