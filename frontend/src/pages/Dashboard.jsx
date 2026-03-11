import { useState, useEffect } from "react";
import { Card, Section, Loader, PageTitle } from "../components/Card";

const API = "http://localhost:5000/api";
const CLUSTER_COLORS = ["#003087","#C9A84C","#40916C","#C0392B","#8E44AD"];
const CLUSTER_NAMES  = ["Cluster A","Cluster B","Cluster C","Cluster D","Cluster E"];

function SimpleBar({ label, value, max, color }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
        <span style={{ color: "#444", fontWeight: 500 }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{value}</span>
      </div>
      <div style={{ background: "#EEF2FF", borderRadius: 6, height: 10 }}>
        <div style={{ width: `${pct}%`, background: color, borderRadius: 6, height: 10, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/dashboard/summary`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (!data) return <div style={{ color: "red", padding: 40 }}>⚠️ Could not connect to API. Make sure Flask is running on port 5000.</div>;

  const maxCluster = Math.max(...Object.values(data.cluster_sizes));

  return (
    <div>
      <PageTitle title="System Dashboard" subtitle="Smart Roommate Matching System – Covenant University" />

      {/* KPI Cards */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <Card title="Total Students"    value={data.total_students}         icon="👥" color="#003087" />
        <Card title="Rooms Available"   value={data.total_rooms}            icon="🏠" color="#C9A84C" />
        <Card title="Students Assigned" value={data.assigned}               icon="✅" color="#40916C" />
        <Card title="Occupancy Rate"    value={`${data.occupancy_rate}%`}   icon="📈" color="#8E44AD" sub="of all rooms filled" />
        <Card title="Compatibility Rate" value={`${data.compatibility_rate}%`} icon="🤝" color="#C0392B" sub="same-cluster rooms" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Cluster Distribution */}
        <Section title="Cluster Distribution">
          {Object.entries(data.cluster_sizes).map(([k, v]) => (
            <SimpleBar key={k}
              label={CLUSTER_NAMES[parseInt(k)]}
              value={v} max={maxCluster}
              color={CLUSTER_COLORS[parseInt(k)]}
            />
          ))}
        </Section>

        {/* Data Quality */}
        <Section title="Data Quality Report">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { label: "Total Responses",      value: data.cleaning_report.total_rows,       icon: "📋", good: true },
              { label: "Missing Values",        value: data.cleaning_report.missing_values,   icon: "❓", good: data.cleaning_report.missing_values === 0 },
              { label: "Duplicate Rows",        value: data.cleaning_report.duplicate_rows,   icon: "🔄", good: data.cleaning_report.duplicate_rows === 0 },
              { label: "Duplicate Matric Nos.", value: data.cleaning_report.duplicate_matric, icon: "🆔", good: data.cleaning_report.duplicate_matric === 0 },
            ].map(item => (
              <div key={item.label} style={{
                padding: "14px 16px", borderRadius: 10,
                background: item.good ? "#F0FDF4" : "#FFF7ED",
                border: `1px solid ${item.good ? "#BBF7D0" : "#FED7AA"}`,
              }}>
                <div style={{ fontSize: 20 }}>{item.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: item.good ? "#166534" : "#9A3412" }}>{item.value}</div>
                <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* ML Metrics */}
        <Section title="ML Model Performance">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Algorithm",          value: "K-Means (K=5)",       color: "#003087" },
              { label: "Silhouette Score",   value: data.silhouette_score,  color: "#40916C" },
              { label: "Number of Clusters", value: data.num_clusters,       color: "#C9A84C" },
              { label: "Optimization",       value: "Greedy CP-SAT style",   color: "#8E44AD" },
            ].map(item => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
                <span style={{ fontSize: 13, color: "#555" }}>{item.label}</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: item.color }}>{item.value}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Pipeline Steps */}
        <Section title="System Pipeline">
          {[
            { step: "1", label: "Data Collection",    desc: "500 student survey responses via Google Forms", done: true },
            { step: "2", label: "Preprocessing",      desc: "Cleaned, encoded & normalized — 0 missing values", done: true },
            { step: "3", label: "EDA",                desc: "12 features analyzed, correlation matrix computed", done: true },
            { step: "4", label: "K-Means Clustering", desc: "K=5 clusters, Elbow + Silhouette methods applied", done: true },
            { step: "5", label: "Room Allocation",    desc: `${data.assigned} students assigned, ${data.compatibility_rate}% compatibility`, done: true },
          ].map(item => (
            <div key={item.step} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: item.done ? "#003087" : "#E5E7EB", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{item.done ? "✓" : item.step}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>{item.label}</div>
                <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}
