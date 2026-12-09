import { useRef, useState } from "react";
import Layout from "../components/Layout";
import MarkdownRenderer from "../components/MarkdownRenderer";
import { api } from "../lib/api";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";
import {
  FaRobot,
  FaPaperPlane,
  FaUserCheck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaFire,
} from "react-icons/fa";

const QUICK_PROMPTS = [
  "Build a 4-day Upper/Lower hypertrophy split",
  "How do I fix squat depth and knee cave?",
  "What macros should I target for lean fat loss?",
  "When should I take a deload week?",
];

const EXERCISES = [
  "Squat",
  "Deadlift",
  "Bench Press",
  "Push-Up",
  "Overhead Press",
  "Plank",
];

export default function AICoachPage() {
  const { aiMode } = useApp();
  const [activeTab, setActiveTab] = useState("chat");

  // Chat state
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "### Welcome to APEX AI Coach\n\nAsk me anything about **workout splits**, **exercise form**, **macros**, or **recovery**—or switch to **Posture & Form Check** for joint-by-joint lift cues.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const endRef = useRef(null);

  // Form check state
  const [exercise, setExercise] = useState("Squat");
  const [experience, setExperience] = useState("intermediate");
  const [painOrIssue, setPainOrIssue] = useState("");
  const [kneeAngle, setKneeAngle] = useState(95);
  const [torsoLean, setTorsoLean] = useState(30);
  const [formResult, setFormResult] = useState(null);
  const [checkingForm, setCheckingForm] = useState(false);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    const userMsg = { role: "user", text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput("");
    setSending(true);

    try {
      const res = await api.post("/coach/chat", {
        message: text,
        history: nextHistory.slice(-6),
      });
      setMessages((m) => [...m, { role: "bot", text: res.data.reply }]);
      if (res.data.notice) setNotice(res.data.notice);
    } catch {
      toast.error("AI Coach unavailable — showing quick offline tip");
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text: "### Offline Mode\n\nCouldn't reach the backend server. Ensure FastAPI is running on port `8000` for full AI Coach analysis.",
        },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    }
  };

  const runFormCheck = async (e) => {
    e.preventDefault();
    setCheckingForm(true);
    try {
      const res = await api.post("/coach/form-check", {
        exercise,
        experience,
        pain_or_issue: painOrIssue,
        knee_angle: exercise === "Squat" ? Number(kneeAngle) : null,
        torso_lean: ["Squat", "Deadlift", "Overhead Press"].includes(exercise)
          ? Number(torsoLean)
          : null,
      });
      setFormResult(res.data);
      toast.success(`Analyzed ${exercise} biomechanics`);
    } catch {
      toast.error("Form check failed");
    } finally {
      setCheckingForm(false);
    }
  };

  return (
    <Layout
      title="AI Coach & Form Check"
      subtitle="Structured training coaching and joint-by-joint posture analysis"
    >
      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === "chat" ? "active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          <FaRobot /> AI Fitness Coach
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "form" ? "active" : ""}`}
          onClick={() => setActiveTab("form")}
        >
          <FaUserCheck /> Posture & Form Check
        </button>
      </div>

      {activeTab === "chat" ? (
        <div className="card">
          <div className="card-header" style={{ flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="badge badge-emerald">
                <FaRobot /> {aiMode === "demo" ? "Demo Coach Engine" : `Live ${aiMode.toUpperCase()}`}
              </span>
              {notice && <span className="stat-sub">{notice}</span>}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="chip"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <div
            style={{
              height: 420,
              overflowY: "auto",
              padding: 16,
              borderRadius: 14,
              background: "var(--bg)",
              border: "1px solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "85%",
                    padding: "12px 16px",
                    borderRadius: 14,
                    background:
                      m.role === "user"
                        ? "linear-gradient(135deg, var(--accent), var(--accent-strong))"
                        : "var(--surface)",
                    color: m.role === "user" ? "#ffffff" : "var(--text)",
                    border: m.role === "user" ? "none" : "1px solid var(--border)",
                    fontSize: 14,
                  }}
                >
                  {m.role === "user" ? m.text : <MarkdownRenderer content={m.text} />}
                </div>
              </div>
            ))}
            {sending && (
              <div style={{ maxWidth: 220 }}>
                <div className="skeleton" style={{ height: 34 }} />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{ display: "flex", gap: 10, marginTop: 14 }}
          >
            <input
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about workouts, form cues, macros, or recovery..."
            />
            <button className="btn btn-primary" type="submit" disabled={sending || !input.trim()}>
              <FaPaperPlane /> <span className="hide-xs">Send</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="split-layout-left">
          <form className="card" onSubmit={runFormCheck}>
            <div className="card-header">
              <h3 className="card-title">Form & Posture Analyzer</h3>
              <span className="badge badge-cyan">Biomechanics</span>
            </div>

            <div className="form-group">
              <label className="form-label">Select Movement</label>
              <select
                className="select"
                value={exercise}
                onChange={(e) => setExercise(e.target.value)}
              >
                {EXERCISES.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select
                className="select"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {exercise === "Squat" && (
              <div className="form-group">
                <label className="form-label">
                  Bottom Knee Angle: <strong className="mono">{kneeAngle}°</strong>
                </label>
                <input
                  type="range"
                  min="70"
                  max="130"
                  value={kneeAngle}
                  onChange={(e) => setKneeAngle(Number(e.target.value))}
                />
              </div>
            )}

            {["Squat", "Deadlift", "Overhead Press"].includes(exercise) && (
              <div className="form-group">
                <label className="form-label">
                  Forward Torso Lean: <strong className="mono">{torsoLean}°</strong>
                </label>
                <input
                  type="range"
                  min="10"
                  max="65"
                  value={torsoLean}
                  onChange={(e) => setTorsoLean(Number(e.target.value))}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Observed Issues or Discomfort (optional)</label>
              <textarea
                className="textarea"
                rows={3}
                value={painOrIssue}
                onChange={(e) => setPainOrIssue(e.target.value)}
                placeholder="e.g., knee cave at bottom, lower back tightness, shoulder pinch..."
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={checkingForm}>
              {checkingForm ? "Analyzing..." : "Run Form Diagnostic"}
            </button>
          </form>

          <div>
            {!formResult ? (
              <div className="card empty-state">
                Select an exercise and click <strong>Run Form Diagnostic</strong> to get joint checkpoints, fault fixes, and warm-up drills.
              </div>
            ) : (
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div className="card-header" style={{ marginBottom: 0 }}>
                  <div>
                    <h2 style={{ margin: 0 }}>{formResult.exercise} Form Report</h2>
                    <div className="stat-sub">
                      Muscles: {formResult.primary_muscles.join(" • ")}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="stat-label">Form Score</div>
                    <div className="stat-value mono" style={{ color: "var(--accent)", marginTop: 0 }}>
                      {formResult.form_score}/100
                    </div>
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: "0 0 8px" }}>Personalized Feedback</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {formResult.personalized_cues.map((cue, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: "var(--accent-soft)",
                          fontSize: 13,
                        }}
                      >
                        <FaFire style={{ marginRight: 6 }} /> {cue}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: "0 0 8px" }}>Joint Checkpoints</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {formResult.checkpoints.map((cp, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          background: "var(--bg)",
                          border: "1px solid var(--border)",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10,
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <strong>{cp.joint}</strong>
                          <div className="stat-sub">{cp.cue}</div>
                        </div>
                        <span className={`badge ${cp.status === "pass" ? "badge-emerald" : "badge-amber"}`}>
                          {cp.status === "pass" ? <FaCheckCircle /> : <FaExclamationTriangle />}
                          {cp.status === "pass" ? "Pass" : "Watch"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid-2">
                  <div>
                    <h4 style={{ margin: "0 0 8px" }}>Common Fault Fixes</h4>
                    {formResult.common_faults.map((f, idx) => (
                      <div key={idx} style={{ marginBottom: 8, fontSize: 13 }}>
                        <strong>{f.fault}:</strong>{" "}
                        <span style={{ color: "var(--text-muted)" }}>{f.fix}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 8px" }}>Pre-Lift Warm-Up</h4>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-muted)" }}>
                      {formResult.warmup.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
