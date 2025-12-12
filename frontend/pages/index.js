import { useEffect, useState, useMemo } from "react";
import Layout from "../components/Layout";
import Header from "../components/Header";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function Dashboard(){
  const [sessions, setSessions] = useState([]);
  const [user,setUser] = useState("");
  const [reps,setReps] = useState("");
  const [score,setScore] = useState("");

  const API = "http://127.0.0.1:8000";

  const loadSessions = async () => {
    try{
      const res = await axios.get(`${API}/sessions`);
      const logs = Array.isArray(res.data.logs) ? res.data.logs : (res.data.logs || []);
      setSessions(logs);
    }catch(err){
      console.error(err);
      toast.error("Failed to load sessions");
    }
  };

  useEffect(()=>{ loadSessions() },[]);

  const submitSession = async () => {
    if(!user){ toast.error("Enter user id"); return; }
    try{
      const res = await axios.post(`${API}/log_session`, {
        user_id:user, reps: Number(reps||0), score: Number(score||0), timestamp: new Date().toISOString()
      });
      toast.success("Session saved");
      setUser(""); setReps(""); setScore("");
      loadSessions();
    }catch(err){
      console.error(err);
      toast.error("Submit failed");
    }
  };

  // derived
  const totalReps = useMemo(()=> sessions.reduce((a,s)=>a + (Number(s.reps)||0),0),[sessions]);
  const bestScore = useMemo(()=> sessions.length? Math.max(...sessions.map(s=>Number(s.score||0))) : 0, [sessions]);

  // series for last 14 days
  const series = useMemo(()=>{
    const map = {};
    sessions.forEach(s=>{
      const d = s.timestamp ? new Date(s.timestamp) : new Date();
      if(isNaN(d)) return;
      const key = d.toISOString().slice(0,10);
      map[key] = map[key] || {date:key, reps:0, sessions:0};
      map[key].reps += Number(s.reps||0);
      map[key].sessions += 1;
    });
    const days = [];
    for(let i=13;i>=0;i--){
      const d = new Date(); d.setDate(d.getDate()-i);
      const key = d.toISOString().slice(0,10);
      days.push(map[key] || {date:key,reps:0,sessions:0});
    }
    return days;
  },[sessions]);

  return (
    <Layout>
      <Header title="Dashboard" subtitle="Insights & performance" />

      <motion.div initial={{opacity:0, y:6}} animate={{opacity:1,y:0}} transition={{duration:0.5}}>
        <section className="cards" style={{marginTop:12}}>
          <div className="card">
            <div className="statTitle">Total Sessions</div>
            <div className="statVal">{sessions.length}</div>
          </div>
          <div className="card">
            <div className="statTitle">Total Reps</div>
            <div className="statVal">{totalReps}</div>
          </div>
          <div className="card">
            <div className="statTitle">Best Score</div>
            <div className="statVal">{bestScore}</div>
          </div>
        </section>

        <section style={{display:"flex",gap:18,marginTop:22,alignItems:"flex-start"}}>
          <div style={{flex:2}}>
            <div className="card" style={{marginBottom:18}}>
              <h3 style={{marginTop:0}}>Reps — Last 14 days</h3>
              <div style={{height:260}}>
                <ResponsiveContainer>
                  <LineChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(d)=>d.slice(5)} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="reps" stroke="#1976d2" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 style={{marginTop:0}}>Sessions per day</h3>
              <div style={{height:220}}>
                <ResponsiveContainer>
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(d)=>d.slice(5)} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="sessions" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div style={{flex:1}}>
            <div className="formCard">
              <h3 style={{marginTop:0}}>Log Workout</h3>
              <input placeholder="User id" value={user} onChange={(e)=>setUser(e.target.value)} />
              <input placeholder="Reps" value={reps} onChange={(e)=>setReps(e.target.value)} />
              <input placeholder="Score" value={score} onChange={(e)=>setScore(e.target.value)} />
              <button className="btn" onClick={submitSession}>Submit</button>
            </div>

            <div className="tableCard">
              <h3 style={{marginTop:0}}>Recent sessions</h3>
              <div style={{maxHeight:260,overflow:"auto"}}>
                <table className="table">
                  <thead>
                    <tr><th>User</th><th>Reps</th><th>Score</th><th>Time</th></tr>
                  </thead>
                  <tbody>
                    {sessions.slice().reverse().map((s,i)=>(
                      <tr key={i}>
                        <td>{s.user_id}</td>
                        <td>{s.reps}</td>
                        <td>{s.score}</td>
                        <td>{s.timestamp? new Date(s.timestamp).toLocaleString() : "-"}</td>
                      </tr>
                    ))}
                    {sessions.length===0 && <tr><td colSpan={4} style={{padding:16,textAlign:"center",color:"#64748b"}}>No sessions yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </motion.div>
    </Layout>
  );
}


