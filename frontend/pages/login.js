import { useState } from "react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginUser = async () => {
    const res = await fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    
    if (data.token) {
      localStorage.setItem("token", data.token);
      alert("Login Successful!");
      window.location.href = "/dashboard";
    } else {
      alert(data.detail || "Login failed");
    }
  };

  return (
    <div className="page">
      <h2>Login</h2>
      <input placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
      <button onClick={loginUser}>Login</button>
    </div>
  );
}
