// App.jsx
import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import "./App.css";

export default function App() {
  const [caregiver, setCaregiver] = useState(null);

  // Check for saved session on mount
  useEffect(() => {
    const saved = localStorage.getItem("caregiver");
    if (saved) {
      try {
        setCaregiver(JSON.parse(saved));
      } catch {
        localStorage.removeItem("caregiver");
      }
    }
  }, []);

  const handleLogin = (caregiverData) => {
    setCaregiver(caregiverData);
    localStorage.setItem("caregiver", JSON.stringify(caregiverData));
  };

  const handleLogout = () => {
    setCaregiver(null);
    localStorage.removeItem("caregiver");
  };

  // Show login if not authenticated
  if (!caregiver) {
    return <Login onLogin={handleLogin} />;
  }

  // Show dashboard if authenticated
  return <Dashboard caregiver={caregiver} onLogout={handleLogout} />;
}
