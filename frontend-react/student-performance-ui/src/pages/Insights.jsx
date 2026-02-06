import { useEffect, useMemo, useState } from "react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
  ScatterChart,
  Scatter,
  Line,
} from "recharts"
import { Trophy, Loader2, AlertTriangle, ShieldAlert, Scale } from "lucide-react"

const API = "http://127.0.0.1:8000"

function LoadingCard({ text }) {
  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Loader2 className="spin" size={18} />
        <div style={{ fontWeight: 950 }}>{text}</div>
      </div>
      <div className="p" style={{ marginTop: 8 }}>
        Fetching live research artifacts from FastAPI…
      </div>
    </div>
  )
}

function ErrorCard({ error }) {
  return (
    <div className="card" style={{ background: "#fff7ed", borderColor: "rgba(245,158,11,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <AlertTriangle size={18} color="#9a3412" />
        <div style={{ fontWeight: 950, color: "#9a3412" }}>Could not load Insights</div>
      </div>
      <div style={{ marginTop: 8, color: "#9a3412" }}>{error}</div>
      <div className="p" style={{ marginTop: 10 }}>
        Check FastAPI is running on <b>http://127.0.0.1:8000</b> and the JSON artifacts exist.
      </div>
    </div>
  )
}

function BestModelCard({ name, mae, rmse, r2 }) {
  return (
    <div
      className="card hero"
      style={{
        padding: 18,
        borderColor: "rgba(16,185,129,0.35)",
        background: "#ecfdf5",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="kpi-icon" style={{ background: "rgba(16,185,129,0.14)", color: "#065f46" }}>
            <Trophy size={18} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 950, color: "#065f46" }}>Best Model (5-fold CV)</div>
            <div style={{ fontSize: 22, fontWeight: 950, color: "#065f46", marginTop: 2 }}>{name}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <span className="badge">MAE {mae.toFixed(3)}</span>
          <span className="badge">RMSE {rmse.toFixed(3)}</span>
          <span className="badge">R² {r2.toFixed(3)}</span>
          <span className="badge">Live from FastAPI</span>
        </div>
      </div>
    </div>
  )
}

function UncertaintyCard({ u }) {
  return (
    <div className="card" style={{ borderColor: "rgba(59,130,246,0.25)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="kpi-icon" style={{ background: "rgba(37,99,235,0.10)", color: "#1d4ed8" }}>
          <ShieldAlert size={18} />
        </div>
        <h3 className="section-title" style={{ margin: 0 }}>Uncertainty (Reliability)</h3>
      </div>

      <div className="p" style={{ marginTop: 10 }}>
        Uncertainty is estimated using cross-validation residual error.
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <span className="badge">RMSE(CV): {Number(u.rmse_cv).toFixed(3)}</span>
        <span className="badge">MAE(CV): {Number(u.mae_cv).toFixed(3)}</span>
        <span className="badge">R²(CV): {Number(u.r2_cv).toFixed(3)}</span>
      </div>

      <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 13 }}>
        {u.interval_note || "Approx 95% PI = pred ± 1.96×RMSE(CV)"}
      </div>
    </div>
  )
}

function EthicsCard() {
  return (
    <div className="card" style={{ borderColor: "rgba(124,58,237,0.25)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="kpi-icon" style={{ background: "rgba(124,58,237,0.10)", color: "#6d28d9" }}>
          <Scale size={18} />
        </div>
        <h3 className="section-title" style={{ margin: 0 }}>Ethics & Bias Mitigation</h3>
      </div>

      <p className="p" style={{ marginTop: 10 }}>
        To reduce bias and improve ethical robustness, the final model excludes sensitive or proxy demographic attributes:
      </p>

      <ul style={{ marginTop: 10, paddingLeft: 18, lineHeight: 1.8, color: "#334155" }}>
        <li><b>sex</b> (sensitive attribute)</li>
        <li><b>address</b> (socioeconomic proxy)</li>
        <li><b>school</b> (institution/proxy bias)</li>
      </ul>

      <div className="p" style={{ marginTop: 10 }}>
        Predictions are based on behavioural/academic factors (study time, failures, absences, support indicators) to support fairer decision-making.
      </div>
    </div>
  )
}

export default function Insights() {
  const [cv, setCv] = useState(null)
  const [fi, setFi] = useState(null)
  const [unc, setUnc] = useState(null)
  const [resid, setResid] = useState(null)
  const [calib, setCalib] = useState(null)

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError("")
      try {
        const [r1, r2, r3, r5, r6] = await Promise.all([
          fetch(`${API}/research/results`),
          fetch(`${API}/explain/feature-importance`),
          fetch(`${API}/research/uncertainty`),
          fetch(`${API}/research/residuals`),
          fetch(`${API}/research/calibration`),
        ])

        if (!r1.ok) throw new Error(`research/results failed: ${r1.status}`)
        if (!r2.ok) throw new Error(`feature-importance failed: ${r2.status}`)
        if (!r3.ok) throw new Error(`research/uncertainty failed: ${r3.status}`)
        if (!r5.ok) throw new Error(`research/residuals failed: ${r5.status}`)
        if (!r6.ok) throw new Error(`research/calibration failed: ${r6.status}`)

        const results = await r1.json()
        const explain = await r2.json()
        const uncertainty = await r3.json()
        const residuals = await r5.json()
        const calibration = await r6.json()

        setCv(results?.cv_results || [])
        setFi(explain?.top_features || [])
        setUnc(uncertainty || null)
        setResid(residuals || null)
        setCalib(calibration || null)
      } catch (e) {
        setError(e?.message || "Failed to load Insights")
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [])

  const best = useMemo(() => {
    if (!cv || cv.length === 0) return null
    return [...cv].sort((a, b) => a.mae_mean - b.mae_mean)[0]
  }, [cv])

  const cvChart = useMemo(() => {
    if (!cv) return []
    return cv.map((m) => ({
      model: m.model,
      MAE: Number(m.mae_mean),
      RMSE: Number(m.rmse_mean),
      R2: Number(m.r2_mean),
    }))
  }, [cv])

  const fiChart = useMemo(() => {
    if (!fi) return []
    return fi.slice(0, 12).map((x) => ({
      feature: x.feature,
      importance: Number(x.importance_mean),
    }))
  }, [fi])

  const residChart = useMemo(() => {
    if (!resid?.histogram) return []
    return resid.histogram.map((x) => ({
      bin: Number(x.bin),
      count: Number(x.count),
    }))
  }, [resid])

  const calibPoints = useMemo(() => {
    if (!calib?.points) return []
    return calib.points.map((p) => ({ actual: Number(p.actual), predicted: Number(p.predicted) }))
  }, [calib])

  const idealLine = useMemo(() => {
    if (!calib?.ideal_line) return [{ x: 0, y: 0 }, { x: 20, y: 20 }]
    return calib.ideal_line.map((d) => ({ x: Number(d.x), y: Number(d.y) }))
  }, [calib])

  const FEATURE_COLORS = ["#2563eb", "#16a34a", "#dc2626", "#f59e0b", "#7c3aed"]

  return (
    <div>
      <div className="card hero" style={{ padding: 18 }}>
        <h1 className="h1">Model Insights (Research Grade)</h1>
        <p className="p">
          Live results: cross-validation + explainability + uncertainty + residual analysis + calibration.
        </p>

        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <span className="badge">5-fold CV</span>
          <span className="badge">Permutation importance</span>
          <span className="badge">Uncertainty</span>
          <span className="badge">Residuals</span>
          <span className="badge">Calibration</span>
          <span className="badge">Bias-reduced</span>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        {loading && <LoadingCard text="Loading research artifacts" />}
        {!loading && error && <ErrorCard error={error} />}
        {!loading && !error && best && (
          <BestModelCard
            name={best.model}
            mae={Number(best.mae_mean)}
            rmse={Number(best.rmse_mean)}
            r2={Number(best.r2_mean)}
          />
        )}
      </div>

      {!loading && !error && (
        <div style={{ marginTop: 14 }} className="grid-2">
          <EthicsCard />
          {unc && <UncertaintyCard u={unc} />}
        </div>
      )}

      {!loading && !error && (
        <div style={{ marginTop: 14 }} className="grid-2">
          {/* CV */}
          <div className="card">
            <h3 className="section-title">Cross-Validation Results</h3>
            <p className="p" style={{ marginTop: 6 }}>
              Model comparison using mean CV metrics.
            </p>
            <div style={{ height: 320, marginTop: 10 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cvChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="model" tick={{ fontSize: 11 }} interval={0} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="MAE" fill="#2563eb" />
                  <Bar dataKey="RMSE" fill="#16a34a" />
                  <Bar dataKey="R2" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Importance */}
          <div className="card">
            <h3 className="section-title">Permutation Feature Importance</h3>
            <p className="p" style={{ marginTop: 6 }}>
              Top features by impact on prediction error (explainability).
            </p>
            <div style={{ height: 320, marginTop: 10 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fiChart} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="feature" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="importance">
                    {fiChart.map((_, idx) => (
                      <Cell key={idx} fill={FEATURE_COLORS[idx % FEATURE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Residuals */}
      {!loading && !error && resid?.histogram && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3 className="section-title">Residual Error Distribution</h3>
          <p className="p" style={{ marginTop: 6 }}>
            Residual = actual − predicted (test set). Centered near 0 suggests unbiased predictions.
          </p>

          <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span className="badge">Mean residual: {Number(resid.mean_residual).toFixed(3)}</span>
            <span className="badge">Std residual: {Number(resid.std_residual).toFixed(3)}</span>
            <span className="badge">n={resid.n_test}</span>
          </div>

          <div style={{ height: 320, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={residChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bin" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Calibration */}
      {!loading && !error && calib?.points && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3 className="section-title">Calibration: Predicted vs Actual</h3>
          <p className="p" style={{ marginTop: 6 }}>
            Each point is a student (test set). The diagonal is the ideal line (perfect prediction).
          </p>

          <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span className="badge">Test MAE: {Number(calib.metrics?.mae).toFixed(3)}</span>
            <span className="badge">Test RMSE: {Number(calib.metrics?.rmse).toFixed(3)}</span>
            <span className="badge">Test R²: {Number(calib.metrics?.r2).toFixed(3)}</span>
            <span className="badge">n={calib.n_test}</span>
          </div>

          <div style={{ height: 360, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="actual" domain={[0, 20]} name="Actual" />
                <YAxis type="number" dataKey="predicted" domain={[0, 20]} name="Predicted" />
                <Tooltip />
                <Line type="linear" dataKey="y" data={idealLine} dot={false} stroke="#16a34a" strokeWidth={2} />
                <Scatter data={calibPoints} fill="#2563eb" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
