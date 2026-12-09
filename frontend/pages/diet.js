import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api, readLocal, writeLocal } from "../lib/api";
import { useApp } from "../context/AppContext";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";
import { FaUtensils, FaSyncAlt, FaBookmark, FaTrash, FaTint } from "react-icons/fa";

const MACRO_COLORS = ["#10b981", "#06b6d4", "#f59e0b"];

export default function DietPlanner() {
  const { user } = useApp();
  const [weightKg, setWeightKg] = useState(75);
  const [heightCm, setHeightCm] = useState(176);
  const [age, setAge] = useState(28);
  const [sex, setSex] = useState("male");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [goal, setGoal] = useState("muscle_gain");
  const [dietType, setDietType] = useState("high_protein");
  const [variation, setVariation] = useState(0);

  const [plan, setPlan] = useState(null);
  const [savedDiets, setSavedDiets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const loadSavedDiets = async () => {
    try {
      const res = await api.get("/diet/");
      const list = res.data?.diets || [];
      setSavedDiets(list);
      writeLocal("aigym_diets", list);
      if (!plan && list.length > 0 && list[0].plan?.meals) {
        setPlan(list[0].plan);
      }
    } catch {
      setSavedDiets(readLocal("aigym_diets", []));
    }
  };

  useEffect(() => {
    setMounted(true);
    loadSavedDiets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculatePlan = async (nextVariation = variation) => {
    setLoading(true);
    try {
      const res = await api.post("/diet/generate", {
        weight_kg: Number(weightKg),
        height_cm: Number(heightCm),
        age: Number(age),
        sex,
        activity_level: activityLevel,
        goal,
        diet_type: dietType,
        variation: nextVariation,
      });
      setPlan(res.data.plan);
      toast.success("Macros & meal plan updated!");
    } catch {
      toast.error("Could not generate meal plan");
    } finally {
      setLoading(false);
    }
  };

  const handleSwapMeals = () => {
    const next = variation + 1;
    setVariation(next);
    calculatePlan(next);
  };

  const handleSaveDiet = async () => {
    if (!plan) return;
    try {
      await api.post("/diet/", {
        user_email: user?.email || "demo@aigym.fit",
        title: plan.title,
        goal: plan.goal,
        diet_type: plan.diet_type,
        calories: plan.targets.calories,
        protein_g: plan.targets.protein_g,
        carbs_g: plan.targets.carbs_g,
        fats_g: plan.targets.fats_g,
        plan,
      });
      toast.success("Meal plan saved!");
      loadSavedDiets();
    } catch {
      toast.error("Failed to save diet plan");
    }
  };

  const handleDeleteDiet = async (id) => {
    try {
      await api.delete(`/diet/${id}`);
      toast.success("Meal plan removed");
      loadSavedDiets();
    } catch {
      toast.error("Delete failed");
    }
  };

  const macroChartData = plan
    ? [
        { name: "Protein", value: plan.targets.protein_g * 4, grams: plan.targets.protein_g },
        { name: "Carbs", value: plan.targets.carbs_g * 4, grams: plan.targets.carbs_g },
        { name: "Fats", value: plan.targets.fats_g * 9, grams: plan.targets.fats_g },
      ]
    : [];

  return (
    <Layout
      title="Diet & Macro Planner"
      subtitle="Mifflin-St Jeor calorie targets, macro breakdown, and customizable daily meals"
    >
      <div className="split-layout-left">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              calculatePlan(variation);
            }}
          >
            <div className="card-header">
              <h3 className="card-title">Macro Calculator</h3>
              <span className="badge badge-cyan"><FaUtensils /> TDEE</span>
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input
                  className="input"
                  type="number"
                  min="35"
                  max="250"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input
                  className="input"
                  type="number"
                  min="120"
                  max="230"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  className="input"
                  type="number"
                  min="14"
                  max="90"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sex</label>
                <select className="select" value={sex} onChange={(e) => setSex(e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Activity Level</label>
              <select
                className="select"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
              >
                <option value="sedentary">Sedentary (Desk job)</option>
                <option value="light">Light (1–2 workouts/wk)</option>
                <option value="moderate">Moderate (3–4 workouts/wk)</option>
                <option value="active">Active (5–6 workouts/wk)</option>
                <option value="athlete">Athlete (2x daily / physical job)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Nutrition Goal</label>
              <select className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="fat_loss">Fat Loss (−450 kcal)</option>
                <option value="maintain">Maintenance (0 kcal)</option>
                <option value="muscle_gain">Lean Muscle Gain (+300 kcal)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Preference</label>
              <select
                className="select"
                value={dietType}
                onChange={(e) => setDietType(e.target.value)}
              >
                <option value="balanced">Balanced</option>
                <option value="high_protein">High Protein</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="keto">Keto (Low Carb)</option>
              </select>
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? "Calculating..." : "Calculate & Generate Meals"}
            </button>
          </form>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Saved Meal Plans</h3>
              <span className="badge badge-muted">{savedDiets.length}</span>
            </div>
            {savedDiets.length === 0 ? (
              <div className="empty-state">No saved meal plans yet.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {savedDiets.map((d) => (
                  <div
                    key={d.id}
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
                        if (d.plan?.meals) {
                          setPlan(d.plan);
                          toast.success(`Loaded ${d.title}`);
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{d.title}</div>
                      <div className="stat-sub">
                        P {d.protein_g}g • C {d.carbs_g}g • F {d.fats_g}g
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeleteDiet(d.id)}
                      aria-label="Delete diet plan"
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
              Enter your stats and click <strong>Calculate & Generate Meals</strong> to see your custom macros.
            </div>
          ) : (
            <>
              <div className="card">
                <div className="card-header" style={{ flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 20 }}>{plan.title}</h2>
                    <div className="stat-sub">
                      BMR: <span className="mono">{plan.bmr}</span> kcal • Maintenance TDEE:{" "}
                      <span className="mono">{plan.tdee}</span> kcal
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleSwapMeals}>
                      <FaSyncAlt /> Swap Meals
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveDiet}>
                      <FaBookmark /> Save Plan
                    </button>
                  </div>
                </div>

                <div className="grid-2" style={{ alignItems: "center" }}>
                  <div style={{ height: 220 }}>
                    {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={macroChartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={86}
                          paddingAngle={4}
                        >
                          {macroChartData.map((entry, idx) => (
                            <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val, name, props) => [
                            `${props.payload.grams}g (${val} kcal)`,
                            name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <strong>Protein</strong>
                        <span className="mono">{plan.targets.protein_g}g ({plan.targets.protein_pct}%)</span>
                      </div>
                      <div className="progress-track" style={{ marginTop: 4 }}>
                        <div className="progress-fill" style={{ width: `${plan.targets.protein_pct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <strong>Carbohydrates</strong>
                        <span className="mono">{plan.targets.carbs_g}g ({plan.targets.carbs_pct}%)</span>
                      </div>
                      <div className="progress-track" style={{ marginTop: 4 }}>
                        <div
                          className="progress-fill"
                          style={{
                            width: `${plan.targets.carbs_pct}%`,
                            background: "var(--accent-cyan)",
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <strong>Fats</strong>
                        <span className="mono">{plan.targets.fats_g}g ({plan.targets.fats_pct}%)</span>
                      </div>
                      <div className="progress-track" style={{ marginTop: 4 }}>
                        <div
                          className="progress-fill"
                          style={{
                            width: `${plan.targets.fats_pct}%`,
                            background: "var(--accent-amber)",
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                      <span className="badge badge-cyan">
                        <FaTint /> {plan.targets.water_liters}L water/day
                      </span>
                      <span className="badge badge-muted">
                        Fiber: {plan.targets.fiber_g}g/day
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid-2">
                {plan.meals.map((meal, idx) => (
                  <div key={idx} className="card card-hover">
                    <div className="card-header" style={{ marginBottom: 8 }}>
                      <span className="badge badge-emerald">{meal.slot}</span>
                      <span className="badge badge-muted mono">{meal.prep_min} min prep</span>
                    </div>
                    <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>{meal.name}</h3>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                      <span className="badge badge-cyan mono">{meal.calories} kcal</span>
                      <span className="badge badge-muted mono">P {meal.protein_g}g</span>
                      <span className="badge badge-muted mono">C {meal.carbs_g}g</span>
                      <span className="badge badge-muted mono">F {meal.fats_g}g</span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-muted)" }}>
                      {meal.ingredients.map((ing, ii) => (
                        <li key={ii}>{ing}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
