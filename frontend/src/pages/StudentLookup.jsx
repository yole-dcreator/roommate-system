import { useState } from "react";
import { Section, PageTitle, Badge } from "../components/Card";

const API = "http://localhost:5000/api";
const CLUSTER_COLORS = ["#003087","#C9A84C","#40916C","#C0392B","#8E44AD"];
const CLUSTER_NAMES  = ["Cluster A","Cluster B","Cluster C","Cluster D","Cluster E"];

export default function StudentLookup() {
  const [matric, setMatric] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookup = () => {
    if (!matric.trim()) return;
    setLoading(true); setError(""); setResult(null);
    fetch(`${API}/student/${matric.trim()}`)
      .then(r => { if (!r.ok) throw new Error("Not found"); return r.json(); })
      .then(d => { setResult(d); setLoading(false); })
      .catch(() => { setError("Student not found. Check the matric number and try again."); setLoading(false); });
  };

  const ProfileRow = ({ label, value }) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #F3F4F6", fontSize: 13 }}>
      <span style={{ color: "#666" }}>{label}</span>
      <span style={{ fontWeight: 600, color: "#1a1a2e", textAlign: "right", maxWidth: "55%" }}>{value}</span>
    </div>
  );

  return (
    <div>
      <PageTitle title="Student Lookup" subtitle="Enter a matric or registration number to view assignment and roommate details" />

      <Section title="Search Student">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <input
            value={matric} onChange={e => setMatric(e.target.value)}
            onKeyDown={e => e.key === "Enter" && lookup()}
            placeholder="e.g. 22CG031969 or 2501827"
            style={{ flex: 1, padding: "12px 16px", borderRadius: 10, border: "2px solid #D1D5DB", fontSize: 14, fontFamily: "monospace", outline: "none" }}
          />
          <button onClick={lookup} disabled={loading}
            style={{ padding: "12px 28px", background: "#003087", color: "#fff", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            {loading ? "Searching..." : "🔍 Search"}
          </button>
        </div>
        {error && <div style={{ marginTop: 12, padding: "12px 16px", background: "#FFF2F2", border: "1px solid #FCA5A5", borderRadius: 8, color: "#DC2626", fontSize: 13 }}>⚠️ {error}</div>}
      </Section>

      {result && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {/* Assignment card */}
          <Section title="Room Assignment">
            <div style={{ padding: "20px", background: `${CLUSTER_COLORS[result.assignment.cluster]}10`, borderRadius: 10, border: `2px solid ${CLUSTER_COLORS[result.assignment.cluster]}30`, marginBottom: 16, textAlign: "center" }}>
              <div style={{ fontSize: 36 }}>🏠</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: CLUSTER_COLORS[result.assignment.cluster], marginTop: 8 }}>
                Room {result.assignment.room_number}
              </div>
              <div style={{ fontSize: 14, color: "#555", marginTop: 4 }}>{result.assignment.hostel}</div>
              <div style={{ fontSize: 12, color: "#888", fontFamily: "monospace" }}>ID: {result.assignment.room_id}</div>
            </div>
            <ProfileRow label="Matric Number" value={result.matric_number} />
            <ProfileRow label="Gender" value={result.assignment.gender} />
            <ProfileRow label="Academic Level" value={`${result.assignment.level} Level`} />
            <ProfileRow label="Compatibility Cluster" value={
              <span style={{ color: CLUSTER_COLORS[result.assignment.cluster], fontWeight: 700 }}>
                {CLUSTER_NAMES[result.assignment.cluster]}
              </span>
            } />
          </Section>

          {/* Preference profile */}
          <Section title="Preference Profile">
            {result.profile && Object.entries(result.profile)
              .filter(([k]) => !["Matric Number", "Cluster"].includes(k))
              .map(([k, v]) => <ProfileRow key={k} label={k} value={String(v)} />)
            }
          </Section>

          {/* Roommates */}
          <Section title={`Roommates (${result.roommates.length})`}>
            {result.roommates.length === 0 ? (
              <div style={{ color: "#888", fontSize: 13, padding: 12 }}>No roommates assigned yet.</div>
            ) : (
              result.roommates.map((rm, i) => (
                <div key={rm.matric_number} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "#F8FAFF", borderRadius: 8, marginBottom: 8, border: "1px solid #E0E7FF" }}>
                  <div>
                    <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14 }}>{rm.matric_number}</div>
                    <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{rm.gender} · {rm.level} Level</div>
                  </div>
                  <span style={{ padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700, background: CLUSTER_COLORS[rm.cluster] + "20", color: CLUSTER_COLORS[rm.cluster], border: `1px solid ${CLUSTER_COLORS[rm.cluster]}30` }}>
                    {CLUSTER_NAMES[rm.cluster]}
                  </span>
                </div>
              ))
            )}
          </Section>

          {/* Compatibility note */}
          <Section title="Compatibility Note">
            {(() => {
              const allClusters = [result.assignment.cluster, ...result.roommates.map(r => r.cluster)];
              const allSame = new Set(allClusters).size === 1;
              return (
                <div style={{ padding: 16, background: allSame ? "#F0FDF4" : "#FFFBEB", borderRadius: 10, border: `1px solid ${allSame ? "#BBF7D0" : "#FDE68A"}` }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{allSame ? "✅" : "⚠️"}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: allSame ? "#166534" : "#92400E" }}>
                    {allSame ? "High Compatibility" : "Mixed Compatibility"}
                  </div>
                  <div style={{ fontSize: 13, color: "#555", marginTop: 6 }}>
                    {allSame
                      ? "All roommates are in the same K-Means cluster — maximum lifestyle and preference compatibility."
                      : "Roommates span different clusters. Shared preferences may vary — some lifestyle differences expected."}
                  </div>
                </div>
              );
            })()}
          </Section>
        </div>
      )}
    </div>
  );
}
