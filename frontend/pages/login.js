import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { api } from "../lib/api";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";
import { FaBolt } from "react-icons/fa";

export default function Login() {
  const router = useRouter();
  const { signIn, demoSignIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      signIn(res.data.user, res.data.token);
      toast.success(res.data.msg || "Signed in!");
      router.push("/");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    const u = await demoSignIn();
    toast.success(`Signed in as ${u.username}`);
    router.push("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <span className="brand-icon"><FaBolt /></span>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Sign in to APEX AI</h1>
            <p className="page-subtitle">Access your saved splits, macros, and PR history</p>
          </div>
        </div>

        <form onSubmit={handleLogin}>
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
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-secondary btn-block"
          style={{ marginTop: 10 }}
          onClick={handleDemo}
        >
          Continue with Demo Athlete
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13 }}>
          <Link href="/signup" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Create an account
          </Link>
          <Link href="/" style={{ color: "var(--text-muted)" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
