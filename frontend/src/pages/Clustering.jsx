import { useState, useEffect } from "react";
import { Section, Loader, PageTitle, Badge } from "../components/Card";

const API = "http://localhost:5000/api";
const CLUSTER_COLORS = ["#003087","#C9A84C","#40916C","#C0392B","#8E44AD"];

function LineChart({ xValues, series, title, xLabel, yLabel }) {
  const allVals = series.flatMap(s => s.data);
  const minV = Math.min(...allVals), maxV = Math.max(...allVals);
  const W = 500, H = 200, PAD = { t:20, r:20, b:40, l:60 };
  const xScale = i => PAD.l + (i / (xValues.length - 1)) * (W - PAD.l - PAD.r);
  const yScale = v => PAD.t + (1 - (v - minV) / (maxV - minV || 1)) * (H - PAD.t - PAD.b);
  return (
    <div>
      {title && <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{title}</div>}
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
        {/* Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => {
          const y = PAD.t + t * (H - PAD.t - PAD.b);
          const val = maxV - t * (maxV - minV);
          return (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke="#F0F0F0" strokeWidth={1} />
              <text x={PAD.l - 6} y={y + 4} fontSize={9} fill="#999" textAnchor="end">{Math.round(val)}</text>
            </g>
          );
        })}
        {xValues.map((k, i) => (
          <text key={k} x={xScale(i)} y={H - 8} fontSize={10} fill="#666" textAnchor="middle">{k}</text>
        ))}
        {/* Lines */}
        {series.map((s, si) => {
          const pts = s.data.map((v, i) => `${xScale(i)},${yScale(v)}`).join(" ");
          return (
            <g key={si}>
              <polyline points={pts} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" />
              {s.data.map((v, i) => (
                <circle key={i} cx={xScale(i)} cy={yScale(v)} r={4} fill={s.color} />
              ))}
            </g>
          );
        })}
        <text x={W / 2} y={H + 6} fontSize={10} fill="#888" textAnchor="middle">{xLabel}</text>
        <text x={12} y={H / 2} fontSize={10} fill="#888" textAnchor="middle" transform={`rotate(-90, 12, ${H/2})`}>{yLabel}</text>
      </svg>
      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        {series.map(s => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <div style={{ width: 20, height: 3, background: s.color, borderRadius: 2 }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScatterPlot({ points, centroids, variance }) {
  if (!points?.length) return null;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const W = 520, H = 380, PAD = 40;
  const sx = x => PAD + ((x - xMin) / (xMax - xMin || 1)) * (W - 2 * PAD);
  const sy = y => H - PAD - ((y - yMin) / (yMax - yMin || 1)) * (H - 2 * PAD);
  return (
    <div>
      <p style={{ fontSize: 12, color: "#888", margin: "0 0 8px" }}>
        PC1 explains {(variance[0]*100).toFixed(1)}% variance · PC2 explains {(variance[1]*100).toFixed(1)}% variance
      </p>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`}>
        {points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3}
            fill={CLUSTER_COLORS[p.cluster]} opacity={0.65} />
        ))}
        {centroids?.map((c, i) => (
          <g key={i}>
            <circle cx={sx(c.x)} cy={sy(c.y)} r={10} fill={CLUSTER_COLORS[i]} stroke="#fff" strokeWidth={2} />
            <text x={sx(c.x)} y={sy(c.y) + 4} fontSize={10} textAnchor="middle" fill="#fff" fontWeight="bold">{i+1}</text>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
        {CLUSTER_COLORS.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
            Cluster {String.fromCharCode(65 + i)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Clustering() {
  const [elbow, setElbow] = useState(null);
  const [pca, setPca] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/clustering/elbow`).then(r => r.json()),
      fetch(`${API}/clustering/pca`).then(r => r.json()),
      fetch(`${API}/clustering/summary`).then(r => r.json()),
    ]).then(([e, p, s]) => {
      setElbow(e); setPca(p); setSummary(s); setLoading(false);
    });
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <PageTitle title="K-Means Clustering" subtitle="Optimal K selection, cluster visualisation, and compatibility profiles" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        <Section title="Elbow Method – Inertia vs K">
          <LineChart
            xValues={elbow.k_values}
            series={[{ label: "Inertia (WCSS)", data: elbow.inertias, color: "#003087" }]}
            xLabel="Number of Clusters (K)" yLabel="Inertia"
          />
          <div style={{ marginTop: 12, padding: "10px 14px", background: "#EEF2FF", borderRadius: 8, fontSize: 13 }}>
            📍 Elbow visible at <strong>K=5</strong> — chosen for domain alignment with academic levels
          </div>
        </Section>

        <Section title="Silhouette Score vs K">
          <LineChart
            xValues={elbow.k_values}
            series={[{ label: "Silhouette Score", data: elbow.silhouette_scores, color: "#C9A84C" }]}
            xLabel="Number of Clusters (K)" yLabel="Silhouette Score"
          />
          <div style={{ marginTop: 12, padding: "10px 14px", background: "#FFFBEB", borderRadius: 8, fontSize: 13 }}>
            📍 Suggested K (max silhouette): <strong>{elbow.suggested_k}</strong> · Best score: <strong>{elbow.best_silhouette}</strong>
          </div>
        </Section>
      </div>

      <Section title="PCA 2D Cluster Visualisation">
        <ScatterPlot points={pca.points} centroids={pca.centroids} variance={pca.variance_explained} />
      </Section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
        {summary?.map(cluster => (
          <div key={cluster.cluster_id} style={{
            background: "#fff", borderRadius: 12, padding: 16,
            boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
            borderTop: `4px solid ${cluster.color}`
          }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: cluster.color, marginBottom: 8 }}>{cluster.name}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e" }}>{cluster.size}</div>
            <div style={{ fontSize: 11, color: "#888", marginBottom: 10 }}>students</div>
            <div style={{ fontSize: 12, color: "#555", lineHeight: 1.6 }}>
              <div>👨 Male: <strong>{cluster.male_count}</strong></div>
              <div>👩 Female: <strong>{cluster.female_count}</strong></div>
              <div>📖 Study: <strong>{cluster.top_study_time}</strong></div>
              <div>🌡 Atmosphere: <strong>{cluster.top_atmosphere}</strong></div>
            </div>
            <div style={{ marginTop: 10, fontSize: 11, color: cluster.color, fontStyle: "italic" }}>{cluster.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
