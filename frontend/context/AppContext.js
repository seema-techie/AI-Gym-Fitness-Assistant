import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const AppContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  user: null,
  backendOnline: true,
  aiMode: "demo",
  signIn: () => {},
  signOut: () => {},
  demoSignIn: async () => {},
});

export function AppProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const [user, setUser] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [aiMode, setAiMode] = useState("demo");

  useEffect(() => {
    const savedTheme = localStorage.getItem("aigym_theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    const savedUser = localStorage.getItem("aigym_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("aigym_user");
      }
    }

    api
      .get("/health")
      .then((res) => {
        setBackendOnline(true);
        if (res.data?.ai_mode) setAiMode(res.data.ai_mode);
      })
      .catch(() => {
        setBackendOnline(false);
      });
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("aigym_theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const signIn = (userObj, token) => {
    setUser(userObj);
    localStorage.setItem("aigym_user", JSON.stringify(userObj));
    if (token) localStorage.setItem("aigym_token", token);
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem("aigym_user");
    localStorage.removeItem("aigym_token");
  };

  const demoSignIn = async () => {
    try {
      const res = await api.post("/auth/demo");
      signIn(res.data.user, res.data.token);
      return res.data.user;
    } catch {
      const fallbackUser = { username: "Alex Mercer", email: "demo@aigym.fit" };
      signIn(fallbackUser, "offline-demo-token");
      return fallbackUser;
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        backendOnline,
        aiMode,
        signIn,
        signOut,
        demoSignIn,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
