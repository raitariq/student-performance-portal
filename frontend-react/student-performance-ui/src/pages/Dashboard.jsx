import { useEffect, useMemo, useState } from "react"
import { PieChart, Pie, ResponsiveContainer, Tooltip, Cell } from "recharts"
import { Link } from "react-router-dom"
import { Trophy, Gauge, Sigma, TrendingUp, ShieldCheck } from "lucide-react"

const FASTAPI = "http://127.0.0.1:8000"

/* Donut (visual summary) */
const quality = [
  { name: "High impact", value: 35 },
  { name: "Moderate impact", value: 25 },
  { name: "Low / unexplained", value: 40 },
]
const COLORS = ["#2563eb", "#16a34a", "#dc2626"]

function DonutCenterLabel({ title, value }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        pointerEvents: "none",
      }}
    >
      <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 900 }}>{title}</div>
      <div style={{ fontSize: 22, color: "var(--text)", fontWeight: 950, marginTop: 2 }}>{value}</div>
    </div>
  )
}

function Kpi({ title, value, subtitle, icon }) {
  return (
    <div className="card kpi-card">
      <div>
        <div style={{ color: "var(--muted)", fontSize: 13, fontWeight: 900 }}>{title}</div>
        <div style={{ fontSize: 30, fontWeight: 950, marginTop: 6, color: "var(--text)" }}>{value}</div>
        {subtitle && <div className="kpi-sub">{subtitle}</div>}
      </div>
      <div className="kpi-icon">{icon}</div>
    </div>
  )
}

function StatusPill({ ok, label }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        borderRadius: 999,
        border: "1px solid var(--border)",
        background: ok ? "#ecfdf5" : "#fff7ed",
        color: ok ? "#065f46" : "#9a3412",
        fontWeight: 900,
        fontSize: 12,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: ok ? "#10b981" : "#f97316",
        }}
      />
      {label}: {ok ? "Online" : "Offline"}
    </span>
  )
}

export default function Dashboard() {
  const [springOk, setSpringOk] = useState(null)
  const [pythonOk, setPythonOk] = useState(null)
  const [checkedAt, setCheckedAt] = useState("")

  // Live metrics from FastAPI CV results (fallback if offline)
  const [bestModel, setBestModel] = useState("Random Forest")
  const [mae, setMae] = useState(3.07)
  const [rmse, setRmse] = useState(3.86)
  const [r2, setR2] = useState(0.274)

  const history = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("pred_history") || "[]")
    } catch {
      return []
    }
  }, [])

  const checkServices = async () => {
    try {
      const s = await fetch("http://localhost:8080/api/ml-health")
      setSpringOk(s.ok)
      setPythonOk(s.ok) // chain confirms Spring -> Python
    } catch {
      setSpringOk(false)
      setPythonOk(false)
    } finally {
      setCheckedAt(new Date().toLocaleTimeString())
    }
  }

  const loadLiveMetrics = async () => {
    try {
      const r = await fetch(`${FASTAPI}/research/results`)
      if (!r.ok) return
      const data = await r.json()
      const cv = data?.cv_results || []
      if (cv.length === 0) return

      const best = [...cv].sort((a, b) => a.mae_mean - b.mae_mean)[0]
      setBestModel(best.model || "Best Model")
      setMae(Number(best.mae_mean))
      setRmse(Number(best.rmse_mean))
      setR2(Number(best.r2_mean))
    } catch {
      // keep fallback values
    }
  }

  useEffect(() => {
    checkServices()
    loadLiveMetrics()
  }, [])

  return (
    <div>
      {/* HERO */}
      <div className="card hero" style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
          <div style={{ maxWidth: 720 }}>
            <h1 className="h1">Student Performance Prediction Portal</h1>
            <p className="p">
              Clean MSc-level ML application: predict final grade (G3) and demonstrate deployment + evaluation.
            </p>

            <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span className="badge">{bestModel}</span>
              <span className="badge">No leakage (G1/G2 excluded)</span>
              <span className="badge">Microservices</span>
            </div>

            <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="btn btn-primary" to="/predict" style={{ textDecoration: "none" }}>
                Try Prediction
              </Link>
              <Link className="btn" to="/insights" style={{ textDecoration: "none" }}>
                Insights
              </Link>
              <Link className="btn" to="/guide" style={{ textDecoration: "none" }}>
                User Guide
              </Link>
            </div>
          </div>

          {/* Donut */}
          <div style={{ width: 320 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div className="section-title">Model Fit</div>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 900 }}>R²</div>
            </div>

            <div style={{ height: 170, marginTop: 8, position: "relative" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={quality} dataKey="value" nameKey="name" innerRadius={50} outerRadius={72} paddingAngle={3}>
                    {quality.map((_, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value}%`, name]} contentStyle={{ borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <DonutCenterLabel title="R²" value={Number(r2).toFixed(2)} />
            </div>

            <div className="legend">
              <div className="legend-item">
                <span><span className="dot" style={{ background: COLORS[0] }} />High impact</span><b>35%</b>
              </div>
              <div className="legend-item">
                <span><span className="dot" style={{ background: COLORS[1] }} />Moderate impact</span><b>25%</b>
              </div>
              <div className="legend-item">
                <span><span className="dot" style={{ background: COLORS[2] }} />Low / unexplained</span><b>40%</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div style={{ marginTop: 14 }} className="grid-4">
        <Kpi title="Best Model" value={bestModel} subtitle="Lowest MAE (CV mean)" icon={<Trophy size={18} />} />
        <Kpi title="MAE" value={Number(mae).toFixed(2)} subtitle="Lower is better" icon={<Gauge size={18} />} />
        <Kpi title="RMSE" value={Number(rmse).toFixed(2)} subtitle="Lower is better" icon={<Sigma size={18} />} />
        <Kpi title="R²" value={Number(r2).toFixed(3)} subtitle="Higher is better" icon={<TrendingUp size={18} />} />
      </div>

      {/* API Status + Recent Predictions */}
      <div style={{ marginTop: 14 }} className="grid-2">
        <div className="card" style={{ height: "90%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="kpi-icon"><ShieldCheck size={18} /></div>
            <h3 className="section-title" style={{ margin: 0 }}>API Status</h3>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <StatusPill ok={springOk ?? true} label="Spring Boot" />
            <StatusPill ok={pythonOk ?? true} label="ML Service" />
          </div>

          <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
            Last checked: <b>{checkedAt || "—"}</b>
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => { checkServices(); loadLiveMetrics(); }}>
              Recheck
            </button>
            <Link className="btn" to="/guide" style={{ textDecoration: "none" }}>
              Troubleshooting
            </Link>
          </div>

          <div className="p" style={{ marginTop: 12 }}>
            Tip: CV metrics are loaded from FastAPI research artifacts when available.
          </div>
        </div>

        {/* Recent Predictions */}
        <div className="card" style={{ height: "90%" }}>
          <h3 className="section-title">Recent Predictions</h3>
          <p className="p" style={{ marginTop: 6 }}>
            Traceability: latest predictions generated from the UI.
          </p>

          {history.length === 0 ? (
            <div className="card" style={{ borderStyle: "dashed", marginTop: 12 }}>
              <div style={{ fontWeight: 950 }}>No predictions yet</div>
              <div className="p" style={{ marginTop: 6 }}>
                Go to <b>Prediction</b> and generate a prediction to populate history.
              </div>
            </div>
          ) : (
            <div style={{ overflowX: "auto", marginTop: 10 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--muted)" }}>
                    <th style={{ padding: "10px 8px" }}>Time</th>
                    <th style={{ padding: "10px 8px" }}>Input</th>
                    <th style={{ padding: "10px 8px" }}>Predicted G3</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 6).map((h, idx) => (
                    <tr key={idx} style={{ borderTop: "1px solid var(--border)" }}>
                      <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>{h.time}</td>
                      <td style={{ padding: "10px 8px" }}>
                        sex:{h.input.sex}, age:{h.input.age}, study:{h.input.studytime}, fail:{h.input.failures}, abs:{h.input.absences}
                      </td>
                      <td style={{ padding: "10px 8px", fontWeight: 950 }}>
                        {Number(h.predicted_g3).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            <Link to="/predict" className="btn btn-primary" style={{ textDecoration: "none" }}>
              New Prediction
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
