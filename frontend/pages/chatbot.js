import Layout from "../components/Layout";
import Header from "../components/Header";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function Chatbot(){
  const [messages,setMessages] = useState([]);
  const [input,setInput] = useState("");

  const send = async () => {
    if(!input) return;
    const userMsg = {role:"user", text: input};
    setMessages(m=>[...m, userMsg]);
    setInput("");
    try{
      const res = await axios.post("http://127.0.0.1:8000/chatbot", {message: input});
      setMessages(m=>[...m, {role:"bot", text: res.data.reply || "Sorry, no reply"}]);
    }catch(err){
      console.error(err);
      toast.error("Chatbot request failed");
      setMessages(m=>[...m, {role:"bot", text:"Error: no response"}]);
    }
  };

  return (
    <Layout>
      <Header title="AI Chatbot" subtitle="Ask about workouts, diet or the app" />
      <div className="card" style={{marginTop:12}}>
        <div style={{height:360, overflow:"auto", padding:8, background:"#fbfbff", borderRadius:8}}>
          {messages.map((m,i)=>(
            <div key={i} style={{marginBottom:8, textAlign: m.role==="user" ? "right" : "left"}}>
              <div style={{
                display:"inline-block",
                background: m.role==="user" ? "#0f1724" : "#fff",
                color: m.role==="user" ? "#fff" : "#0f1724",
                padding:"8px 12px", borderRadius:8, boxShadow:"0 4px 10px rgba(2,6,23,0.06)"
              }}>{m.text}</div>
            </div>
          ))}
        </div>

        <div style={{display:"flex",gap:8,marginTop:12}}>
          <input style={{flex:1,padding:10,borderRadius:8,border:"1px solid #e6eef8"}} value={input} onChange={(e)=>setInput(e.target.value)} placeholder="Ask the AI..." />
          <button className="btn" onClick={send}>Send</button>
        </div>
      </div>
    </Layout>
  );
}
