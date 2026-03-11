import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import EDA from "./pages/EDA";
import Clustering from "./pages/Clustering";
import Allocation from "./pages/Allocation";
import StudentLookup from "./pages/StudentLookup";

const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",    icon: "📊" },
  { id: "eda",        label: "EDA",          icon: "🔍" },
  { id: "clustering", label: "Clustering",   icon: "🎯" },
  { id: "allocation", label: "Allocation",   icon: "🏠" },
  { id: "student",    label: "Student Lookup", icon: "👤" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Inter, Arial, sans-serif", background: "#F0F4F8" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: "#003087", color: "#fff",
        display: "flex", flexDirection: "column", padding: "0 0 24px 0",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100,
        boxShadow: "2px 0 8px rgba(0,0,0,0.2)"
      }}>
        <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.15)" }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>🏛️ CU Rooms</div>
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 4 }}>Smart Roommate System</div>
        </div>
        <nav style={{ flex: 1, padding: "16px 0" }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)}
              style={{
                width: "100%", padding: "12px 20px", border: "none", cursor: "pointer",
                background: page === item.id ? "rgba(201,168,76,0.25)" : "transparent",
                color: page === item.id ? "#C9A84C" : "rgba(255,255,255,0.8)",
                fontSize: 14, fontWeight: page === item.id ? 700 : 400,
                textAlign: "left", display: "flex", alignItems: "center", gap: 10,
                borderLeft: page === item.id ? "3px solid #C9A84C" : "3px solid transparent",
                transition: "all 0.15s",
              }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.1)", fontSize: 11, opacity: 0.5 }}>
          Covenant University © 2025
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ marginLeft: 220, flex: 1, padding: "28px 32px", minHeight: "100vh" }}>
        {page === "dashboard"  && <Dashboard  />}
        {page === "eda"        && <EDA        />}
        {page === "clustering" && <Clustering />}
        {page === "allocation" && <Allocation />}
        {page === "student"    && <StudentLookup />}
      </main>
    </div>
  );
}
