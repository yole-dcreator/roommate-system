import { useState, useEffect } from "react";
import { Section, Loader, PageTitle, Badge } from "../components/Card";

const API = "http://localhost:5000/api";
const COLORS = ["#003087","#C9A84C","#40916C","#C0392B","#8E44AD","#1A936F","#E67E22","#2980B9"];

function BarChart({ data, title, height = 200 }) {
  if (!data) return null;
  const max = Math.max(...data.values);
  return (
    <div>
      {title && <div style={{ fontSize: 13, fontWeight: 600, color: "#444", marginBottom: 10 }}>{title}</div>}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height, padding: "0 4px" }}>
        {data.labels.map((label, i) => {
          const pct = (data.values[i] / max) * 100;
          return (
            <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: COLORS[i % COLORS.length] }}>{data.values[i]}</div>
              <div style={{ width: "100%", height: `${pct}%`, background: COLORS[i % COLORS.length], borderRadius: "4px 4px 0 0", minHeight: 4, transition: "height 0.4s ease" }} />
              <div style={{ fontSize: 9, color: "#666", textAlign: "center", lineHeight: 1.2, wordBreak: "break-word", maxWidth: 60 }}>{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DonutChart({ male, female }) {
  const total = male + female;
  const malePct = Math.round((male / total) * 100);
  const femalePct = 100 - malePct;
  const r = 50, cx = 60, cy = 60;
  const circumference = 2 * Math.PI * r;
  const maleDash = (malePct / 100) * circumference;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#C9A84C" strokeWidth="18" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#003087" strokeWidth="18"
          strokeDasharray={`${maleDash} ${circumference}`}
          strokeDashoffset={0} transform={`rotate(-90 ${cx} ${cy})`} />
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#003087">{total}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#888">students</text>
      </svg>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <div style={{ width: 12, height: 12, background: "#003087", borderRadius: 2 }} />
          <span style={{ fontSize: 13 }}>Male: <strong>{male}</strong> ({malePct}%)</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 12, height: 12, background: "#C9A84C", borderRadius: 2 }} />
          <span style={{ fontSize: 13 }}>Female: <strong>{female}</strong> ({femalePct}%)</span>
        </div>
      </div>
    </div>
  );
}

function HeatMap({ data }) {
  if (!data) return null;
  const { columns, matrix } = data;
  const getColor = (v) => {
    const abs = Math.abs(v);
    if (abs < 0.02) return "#f5f5f5";
    if (v > 0) return `rgba(0,48,135,${Math.min(abs * 5, 0.8)})`;
    return `rgba(192,57,43,${Math.min(abs * 5, 0.8)})`;
  };
  const cellSize = Math.floor(520 / columns.length);
  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ display: "inline-flex", flexDirection: "column" }}>
        <div style={{ display: "flex", marginLeft: 80 }}>
          {columns.map((c, i) => (
            <div key={i} style={{ width: cellSize, fontSize: 8, color: "#666", textAlign: "center", padding: "0 1px", transform: "rotate(-40deg)", transformOrigin: "bottom left", height: 50, display: "flex", alignItems: "flex-end" }}>{c}</div>
          ))}
        </div>
        {matrix.map((row, ri) => (
          ri < matrix.length - 1 && (
            <div key={ri} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ width: 80, fontSize: 9, color: "#666", textAlign: "right", paddingRight: 6 }}>{columns[ri]}</div>
              {row.slice(0, ri + 1).map((val, ci) => (
                <div key={ci} title={`${columns[ri]} vs ${columns[ci]}: ${val}`}
                  style={{ width: cellSize, height: cellSize, background: getColor(val), border: "1px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 7, color: Math.abs(val) > 0.3 ? "#fff" : "#333", fontWeight: 600 }}>
                  {Math.abs(val) > 0.04 ? val.toFixed(2) : ""}
                </div>
              ))}
            </div>
          )
        ))}
      </div>
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#666" }}>
        <div style={{ width: 16, height: 16, background: "rgba(192,57,43,0.7)", borderRadius: 2 }} /> Negative
        <div style={{ width: 16, height: 16, background: "#f5f5f5", border: "1px solid #ddd", borderRadius: 2 }} /> ~0
        <div style={{ width: 16, height: 16, background: "rgba(0,48,135,0.7)", borderRadius: 2 }} /> Positive
      </div>
    </div>
  );
}

export default function EDA() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("distributions");

  useEffect(() => {
    fetch(`${API}/eda`).then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <Loader />;

  const tabs = [
    { id: "distributions", label: "📊 Distributions" },
    { id: "gender",        label: "⚧ Gender Analysis" },
    { id: "level",         label: "🎓 Level Analysis" },
    { id: "correlation",   label: "🔗 Correlation" },
  ];

  const SHOW_COLS = [
    "Preferred living environment", "Organize personal space frequency",
    "Atmosphere created", "Preferred study time", "Sleep lights preference",
    "Fan speed preference", "Invite friends frequency",
    "Comfortable with roommate bringing guests", "Okay with roommate studying late night",
    "Productive environment",
  ];

  return (
    <div>
      <PageTitle title="Exploratory Data Analysis" subtitle="Understanding student preference distributions and feature relationships" />

      {/* Tab nav */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: activeTab === t.id ? "#003087" : "#fff",
            color: activeTab === t.id ? "#fff" : "#444",
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}>{t.label}</button>
        ))}
      </div>

      {activeTab === "distributions" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <Section title="Gender Distribution">
              <DonutChart male={data.gender.Male} female={data.gender.Female} />
            </Section>
            <Section title="Academic Level Distribution">
              <BarChart data={{ labels: Object.keys(data.levels).map(k => `Level ${k}`), values: Object.values(data.levels) }} height={160} />
            </Section>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
            {SHOW_COLS.map(col => (
              data.distribution[col] && (
                <Section key={col} title={col}>
                  <BarChart data={data.distribution[col]} height={140} />
                </Section>
              )
            ))}
          </div>
        </div>
      )}

      {activeTab === "gender" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <Section title="Gender vs. Study Time">
            <BarChart data={{ labels: Object.keys(data.gender_vs_study.series), values: Object.values(data.gender_vs_study.series).map(arr => arr.reduce((a, b) => a + b, 0)) }} height={160} />
            <div style={{ marginTop: 12, fontSize: 12, color: "#888" }}>Groups: {data.gender_vs_study.groups.join(", ")}</div>
          </Section>
          <Section title="Gender vs. Atmosphere">
            <BarChart data={{ labels: Object.keys(data.gender_vs_atmosphere.series), values: Object.values(data.gender_vs_atmosphere.series).map(arr => arr.reduce((a, b) => a + b, 0)) }} height={160} />
          </Section>
          {Object.entries(data.gender_vs_study.series).map(([studyTime, counts]) => (
            <Section key={studyTime} title={`${studyTime} — by Gender`}>
              <BarChart data={{ labels: data.gender_vs_study.groups, values: counts }} height={140} />
            </Section>
          ))}
        </div>
      )}

      {activeTab === "level" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {Object.entries(data.level_vs_study.series).map(([studyTime, counts]) => (
            <Section key={studyTime} title={`Study Time: ${studyTime}`}>
              <BarChart data={{ labels: data.level_vs_study.groups.map(g => `L${g}`), values: counts }} height={140} />
            </Section>
          ))}
          {Object.entries(data.level_vs_lights.series).map(([pref, counts]) => (
            <Section key={pref} title={`Lights: ${pref}`}>
              <BarChart data={{ labels: data.level_vs_lights.groups.map(g => `L${g}`), values: counts }} height={140} />
            </Section>
          ))}
        </div>
      )}

      {activeTab === "correlation" && (
        <Section title="Feature Correlation Heatmap (Pearson)">
          <p style={{ fontSize: 13, color: "#666", margin: "0 0 16px" }}>
            Low inter-feature correlations (all below 0.10) confirm that the 12 features capture independent dimensions of compatibility — no redundancy.
          </p>
          <HeatMap data={data.correlation} />
        </Section>
      )}
    </div>
  );
}
