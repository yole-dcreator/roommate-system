import { useState, useEffect } from "react";
import { Section, Loader, PageTitle, Badge } from "../components/Card";

const API = "http://localhost:5000/api";
const CLUSTER_COLORS = ["#003087","#C9A84C","#40916C","#C0392B","#8E44AD"];
const CLUSTER_NAMES  = ["A","B","C","D","E"];

export default function Allocation() {
  const [data, setData] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [genderFilter, setGenderFilter] = useState("");
  const [clusterFilter, setClusterFilter] = useState("");
  const [hostelFilter, setHostelFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchData = (pg = 1) => {
    setLoading(true);
    const params = new URLSearchParams({
      page: pg, per_page: 20,
      ...(genderFilter  && { gender: genderFilter }),
      ...(clusterFilter !== "" && { cluster: clusterFilter }),
      ...(hostelFilter  && { hostel: hostelFilter }),
      ...(search        && { search }),
    });
    Promise.all([
      fetch(`${API}/allocation/results?${params}`).then(r => r.json()),
      fetch(`${API}/allocation/metrics`).then(r => r.json()),
    ]).then(([d, m]) => {
      setData(d); setMetrics(m); setLoading(false);
    });
  };

  useEffect(() => { fetchData(1); }, [genderFilter, clusterFilter, hostelFilter, search]);

  const hostels = ["Daniel Hall","Peter Hall","Paul Hall","Esther Hall","Lydia Hall","Mary Hall"];

  return (
    <div>
      <PageTitle title="Room Allocation" subtitle="Constraint-based optimised room assignments — gender-segregated, cluster-aligned" />

      {/* Metrics row */}
      {metrics && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
          {[
            { label: "Students Assigned",  value: metrics.metrics.total_assigned,        color: "#003087", icon: "✅" },
            { label: "Rooms Used",          value: metrics.metrics.total_rooms_used,       color: "#40916C", icon: "🏠" },
            { label: "Compatibility Rate",  value: `${metrics.metrics.compatibility_rate_pct}%`, color: "#C9A84C", icon: "🤝" },
            { label: "Occupancy Rate",      value: `${metrics.metrics.occupancy_rate_pct}%`,  color: "#8E44AD", icon: "📈" },
            { label: "Same-Cluster Rooms",  value: metrics.metrics.rooms_fully_same_cluster, color: "#C0392B", icon: "🎯" },
          ].map(m => (
            <div key={m.label} style={{ flex: 1, minWidth: 140, background: "#fff", borderRadius: 10, padding: "14px 18px", boxShadow: "0 1px 5px rgba(0,0,0,0.07)", borderLeft: `4px solid ${m.color}` }}>
              <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 0.4 }}>{m.icon} {m.label}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: m.color, marginTop: 4 }}>{m.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Hostel breakdown */}
      {metrics && (
        <Section title="Hostel Occupancy Breakdown">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
            {Object.entries(metrics.hostel_breakdown).map(([hostel, info]) => (
              <div key={hostel} style={{ padding: 12, background: "#F8FAFF", borderRadius: 8, border: "1px solid #E0E7FF", textAlign: "center" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#003087", marginBottom: 4 }}>{hostel}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#1a1a2e" }}>{info.students}</div>
                <div style={{ fontSize: 10, color: "#888" }}>students</div>
                <div style={{ marginTop: 6, height: 6, background: "#EEF2FF", borderRadius: 3 }}>
                  <div style={{ width: `${info.occupancy_pct}%`, background: "#003087", height: 6, borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: 10, color: "#666", marginTop: 3 }}>{info.occupancy_pct}%</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Filters */}
      <Section title="Assignment Table">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          <input placeholder="🔍 Search matric / hostel..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #D1D5DB", fontSize: 13, width: 220 }} />
          <select value={genderFilter} onChange={e => { setGenderFilter(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #D1D5DB", fontSize: 13 }}>
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <select value={clusterFilter} onChange={e => { setClusterFilter(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #D1D5DB", fontSize: 13 }}>
            <option value="">All Clusters</option>
            {[0,1,2,3,4].map(i => <option key={i} value={i}>Cluster {String.fromCharCode(65+i)}</option>)}
          </select>
          <select value={hostelFilter} onChange={e => { setHostelFilter(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #D1D5DB", fontSize: 13 }}>
            <option value="">All Hostels</option>
            {hostels.map(h => <option key={h} value={h}>{h}</option>)}
          </select>
          <a href={`${API}/export/csv`} style={{ padding: "8px 16px", background: "#003087", color: "#fff", borderRadius: 8, fontSize: 13, textDecoration: "none", fontWeight: 600 }}>⬇ Export CSV</a>
        </div>

        {loading ? <Loader /> : (
          <>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>
              Showing {data?.data?.length} of {data?.total} results (Page {data?.page} of {data?.total_pages})
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#003087", color: "#fff" }}>
                    {["Matric Number","Gender","Level","Cluster","Hostel","Room","Room ID"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, fontSize: 12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data?.data?.map((row, i) => (
                    <tr key={row.matric_number} style={{ background: i % 2 === 0 ? "#fff" : "#F8FAFF", borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 600 }}>{row.matric_number}</td>
                      <td style={{ padding: "10px 14px" }}>
                        <span style={{ padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600, background: row.gender === "Male" ? "#EEF2FF" : "#FDF2F8", color: row.gender === "Male" ? "#003087" : "#9C27B0" }}>{row.gender}</span>
                      </td>
                      <td style={{ padding: "10px 14px", fontWeight: 600 }}>{row.level}</td>
                      <td style={{ padding: "10px 14px" }}>
                        <span style={{ padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700, background: CLUSTER_COLORS[row.cluster] + "20", color: CLUSTER_COLORS[row.cluster], border: `1px solid ${CLUSTER_COLORS[row.cluster]}40` }}>
                          Cluster {CLUSTER_NAMES[row.cluster]}
                        </span>
                      </td>
                      <td style={{ padding: "10px 14px" }}>{row.hostel}</td>
                      <td style={{ padding: "10px 14px", fontFamily: "monospace" }}>Room {row.room_number}</td>
                      <td style={{ padding: "10px 14px", fontFamily: "monospace", color: "#888", fontSize: 11 }}>{row.room_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
              {Array.from({ length: Math.min(data?.total_pages || 0, 10) }, (_, i) => i + 1).map(pg => (
                <button key={pg} onClick={() => { setPage(pg); fetchData(pg); }}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #D1D5DB", cursor: "pointer", fontSize: 13, background: page === pg ? "#003087" : "#fff", color: page === pg ? "#fff" : "#333", fontWeight: page === pg ? 700 : 400 }}>
                  {pg}
                </button>
              ))}
            </div>
          </>
        )}
      </Section>
    </div>
  );
}
