import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { api } from "../lib/api";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";
import { FaBolt } from "react-icons/fa";

export default function Signup() {
  const router = useRouter();
  const { signIn } = useApp();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/signup", { username, email, password });
      signIn(res.data.user, res.data.token);
      toast.success("Account created!");
      router.push("/");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <span className="brand-icon"><FaBolt /></span>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Create Athlete Profile</h1>
            <p className="page-subtitle">Start tracking splits, macros, and personal records</p>
          </div>
        </div>

        <form onSubmit={handleSignup}>
          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input
              className="input"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Alex Mercer"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password (6+ chars)</label>
            <input
              className="input"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13 }}>
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Already have an account?
          </Link>
          <Link href="/" style={{ color: "var(--text-muted)" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
