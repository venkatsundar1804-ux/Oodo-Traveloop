import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

document.body.classList.add("light");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(255, 255, 255, 0.92)",
              color: "#17324d",
              border: "1px solid rgba(148,163,184,0.22)",
              borderRadius: "18px",
              padding: "14px 16px",
              boxShadow: "0 22px 70px rgba(118,146,178,0.22)",
              backdropFilter: "blur(18px)"
            },
            success: {
              iconTheme: {
                primary: "#4ea4ff",
                secondary: "#ffffff"
              }
            },
            error: {
              iconTheme: {
                primary: "#ff7a6a",
                secondary: "#ffffff"
              }
            }
          }}
        />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
