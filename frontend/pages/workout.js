import Layout from "../components/Layout";
import Header from "../components/Header";
import { motion } from "framer-motion";

const sample = [
  {id:1,title:"Full Body HIIT", duration:"25 min", level:"Advanced"},
  {id:2,title:"Upper Body Strength", duration:"30 min", level:"Intermediate"},
  {id:3,title:"Core Blast", duration:"18 min", level:"Beginner"}
];

export default function Workouts(){
  return (
    <Layout>
      <Header title="Workouts" subtitle="Choose a workout" />
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:18,marginTop:16}}>
        {sample.map(w=>(
          <motion.div whileHover={{y:-6}} key={w.id} className="card">
            <h3 style={{marginTop:0}}>{w.title}</h3>
            <div style={{color:"#64748b"}}>{w.duration} • {w.level}</div>
            <div style={{marginTop:12}}>
              <button className="btn" onClick={()=>alert("Start workout: "+w.title)}>Start</button>
            </div>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}
