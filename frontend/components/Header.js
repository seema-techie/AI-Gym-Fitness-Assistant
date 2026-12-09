import Link from "next/link";
import { FaBars, FaMoon, FaSun, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";

export default function Header({ title, subtitle, onMenuClick }) {
  const { theme, toggleTheme, user, backendOnline, demoSignIn, signOut } = useApp();

  const handleDemo = async () => {
    const u = await demoSignIn();
    toast.success(`Signed in as ${u.username}`);
  };

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <FaBars />
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header-actions">
        <span
          className={`status-pill ${backendOnline ? "online" : "offline"}`}
          title={backendOnline ? "FastAPI connected" : "Offline local mode"}
        >
          <span className="status-dot" />
          <span className="hide-xs">{backendOnline ? "API Live" : "Local Mode"}</span>
        </span>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? <FaSun /> : <FaMoon />}
        </button>

        {user ? (
          <div className="user-pill">
            <FaUserCircle />
            <span className="hide-xs">{user.username}</span>
            <button
              type="button"
              className="icon-link"
              onClick={() => {
                signOut();
                toast.success("Signed out");
              }}
              title="Sign out"
              aria-label="Sign out"
            >
              <FaSignOutAlt />
            </button>
          </div>
        ) : (
          <div className="auth-actions">
            <button type="button" className="btn btn-secondary btn-sm hide-xs" onClick={handleDemo}>
              Demo Login
            </button>
            <Link href="/login" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
