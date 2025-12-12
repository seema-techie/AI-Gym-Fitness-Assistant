import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard(){
  const [sessions, setSessions] = useState([]);
  useEffect(() => {
  if (!localStorage.getItem("token")) {
    window.location.href = "/login";
  }
}, []);
  useEffect(()=> {
    axios.get('http://localhost:8000/api/workout/sessions').then(r => setSessions(r.data.sessions || []));
  },[]);
  return (
    <div style={{padding:20}}>
      <h2>Dashboard</h2>
      <table border="1" cellPadding="8">
        <thead><tr><th>Time</th><th>Reps</th><th>Score</th><th>User</th></tr></thead>
        <tbody>
          {sessions.map((s,i)=>(
            <tr key={i}>
              <td>{s.timestamp}</td>
              <td>{s.reps}</td>
              <td>{s.score}</td>
              <td>{s.user_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
