export function Card({ title, value, sub, color = "#003087", icon }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 12, padding: "20px 24px",
      boxShadow: "0 1px 6px rgba(0,0,0,0.08)", borderTop: `4px solid ${color}`,
      flex: 1, minWidth: 160,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "#666", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{title}</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#1a1a2e", margin: "6px 0 2px" }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: "#888" }}>{sub}</div>}
        </div>
        {icon && <span style={{ fontSize: 28, opacity: 0.6 }}>{icon}</span>}
      </div>
    </div>
  );
}

export function Section({ title, children, action }) {
  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.08)", marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#003087" }}>{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export function Badge({ label, color = "#003087" }) {
  return (
    <span style={{
      background: color + "20", color, border: `1px solid ${color}40`,
      borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 600
    }}>{label}</span>
  );
}

export function Loader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 60, flexDirection: "column", gap: 12 }}>
      <div style={{ width: 40, height: 40, border: "4px solid #E0E7FF", borderTop: "4px solid #003087", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <div style={{ color: "#666", fontSize: 14 }}>Loading data...</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function PageTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#003087" }}>{title}</h1>
      {subtitle && <p style={{ margin: "6px 0 0", color: "#666", fontSize: 14 }}>{subtitle}</p>}
    </div>
  );
}
