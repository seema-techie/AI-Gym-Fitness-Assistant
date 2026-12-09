import Link from "next/link";
import {
  FaChartLine,
  FaDumbbell,
  FaUtensils,
  FaRobot,
  FaTrophy,
  FaBolt,
  FaTimes,
} from "react-icons/fa";

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: <FaChartLine /> },
  { label: "Workout Planner", href: "/workout", icon: <FaDumbbell /> },
  { label: "Diet & Macros", href: "/diet", icon: <FaUtensils /> },
  { label: "AI Coach & Form", href: "/chatbot", icon: <FaRobot /> },
  { label: "Progress Tracker", href: "/progress", icon: <FaTrophy /> },
];

export default function Sidebar({ active = "/", isOpen = false, onClose = () => {} }) {
  return (
    <>
      {isOpen && <div className="drawer-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Link href="/" className="brand" onClick={onClose}>
            <span className="brand-icon">
              <FaBolt />
            </span>
            <div>
              <div className="brand-title">APEX AI</div>
              <div className="brand-sub">Fitness Studio</div>
            </div>
          </Link>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((it) => {
            const isActive = active === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={onClose}
                className={`nav-item ${isActive ? "active" : ""}`}
              >
                <span className="nav-icon">{it.icon}</span>
                <span>{it.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="promo-card">
            <div className="promo-title">Smart Form & Splits</div>
            <p className="promo-text">
              Generate custom splits, calculate macros, and track PR streaks in real time.
            </p>
            <Link href="/workout" className="btn btn-primary btn-sm" onClick={onClose}>
              New Workout Split
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
