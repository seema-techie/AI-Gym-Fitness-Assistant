import Link from "next/link";
import { FaChartBar, FaDumbbell, FaLeaf, FaRobot } from "react-icons/fa";

export default function Sidebar({ active="/"}){
  const items = [
    {label:"Dashboard", href:"/", icon:<FaChartBar />},
    {label:"Workouts", href:"/workouts", icon:<FaDumbbell />},
    {label:"Diet Plans", href:"/diet", icon:<FaLeaf />},
    {label:"AI Chatbot", href:"/chatbot", icon:<FaRobot />},
  ];

  return (
    <aside className="sidebar">
      <div className="brand">🏋️ <span>AI Gym</span></div>

      <nav style={{display:"flex",flexDirection:"column",gap:6}}>
        {items.map(it => (
          <Link key={it.href} href={it.href} legacyBehavior>
            <a className={`nav-item ${active===it.href ? "active" : ""}`}>
              <span style={{width:20}}>{it.icon}</span>
              <span>{it.label}</span>
            </a>
          </Link>
        ))}
      </nav>

      <div style={{marginTop:"auto",color:"#cbd5e1",fontSize:13}}>
        Pro Dashboard
      </div>
    </aside>
  );
}
