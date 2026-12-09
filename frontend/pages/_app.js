import "../styles/globals.css";
import { Toaster } from "react-hot-toast";
import { AppProvider } from "../context/AppContext";

export default function App({ Component, pageProps }) {
  return (
    <AppProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--surface)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
          },
        }}
      />
      <Component {...pageProps} />
    </AppProvider>
  );
}
