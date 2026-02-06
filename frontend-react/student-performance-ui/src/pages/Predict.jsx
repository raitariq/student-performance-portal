import { useMemo, useState } from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"

const SPRING_API = "http://localhost:8080/api/predict"

const ranges = {
  age: { min: 15, max: 22, hint: "Typical: 15–22" },
  studytime: { min: 1, max: 4, hint: "1 (low) → 4 (high)" },
  failures: { min: 0, max: 4, hint: "0–4" },
  absences: { min: 0, max: 50, hint: "0–50 is common" },
  Dalc: { min: 0, max: 5, hint: "0 = none, 5 = heavy" },
  Walc: { min: 0, max: 5, hint: "0 = none, 5 = heavy" },
  health: { min: 1, max: 5, hint: "1 (bad) → 5 (excellent)" },
  traveltime: { min: 1, max: 4, hint: "1 (short) → 4 (long)" },
  Medu: { min: 0, max: 4, hint: "0–4 ordinal level" },
  Fedu: { min: 0, max: 4, hint: "0–4 ordinal level" },
}

const PROFILES = {
  "Non-drinker (Typical)": {
    age: 17,
    studytime: 2,
    failures: 0,
    absences: 4,
    internet: "yes",
    higher: "yes",
    Dalc: 0,
    Walc: 0,
    health: 3,
    Medu: 2,
    Fedu: 2,
    traveltime: 2,
  },
  "High performer": {
    age: 16,
    studytime: 4,
    failures: 0,
    absences: 0,
    internet: "yes",
    higher: "yes",
    Dalc: 0,
    Walc: 0,
    health: 4,
    Medu: 4,
    Fedu: 4,
    traveltime: 1,
  },
  "At-risk": {
    age: 18,
    studytime: 1,
    failures: 2,
    absences: 20,
    internet: "no",
    higher: "no",
    Dalc: 3,
    Walc: 4,
    health: 2,
    Medu: 1,
    Fedu: 1,
    traveltime: 3,
  },
}

function clamp(n, min, max) {
  const x = Number(n)
  if (Number.isNaN(x)) return min
  return Math.min(max, Math.max(min, x))
}

function validate(form) {
  const errors = {}

  // Required fields (NO sex/address/school anymore)
  ;["internet", "higher"].forEach((k) => {
    if (!form[k]) errors[k] = "Required"
  })

  for (const key of Object.keys(ranges)) {
    const { min, max } = ranges[key]
    const v = Number(form[key])
    if (Number.isNaN(v)) errors[key] = "Must be a number"
    else if (v < min || v > max) errors[key] = `Must be between ${min} and ${max}`
  }

  return errors
}

function InputLabel({ title, hint }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
      <div style={{ fontSize: 12, fontWeight: 950, color: "var(--muted)" }}>{title}</div>
      {hint && <div style={{ fontSize: 12, color: "var(--muted)" }}>{hint}</div>}
    </div>
  )
}

function FieldError({ msg }) {
  if (!msg) return null
  return (
    <div style={{ marginTop: 6, fontSize: 12, color: "#b91c1c", display: "flex", gap: 6, alignItems: "center" }}>
      <AlertCircle size={14} />
      {msg}
    </div>
  )
}

function EduSelect({ value, onChange }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(Number(e.target.value))}>
      <option value={0}>0 — none</option>
      <option value={1}>1 — primary (≤4th)</option>
      <option value={2}>2 — 5th–9th</option>
      <option value={3}>3 — secondary</option>
      <option value={4}>4 — higher</option>
    </select>
  )
}

export default function Predict() {
  const [form, setForm] = useState({
    // Key fields used
    age: 17,
    internet: "yes",
    higher: "yes",

    studytime: 2,
    failures: 0,
    absences: 4,

    // ✅ Non-drinker defaults
    Dalc: 0,
    Walc: 0,
    health: 3,

    // Advanced (optional)
    Medu: 2,
    Fedu: 2,
    traveltime: 2,

    // Other dataset fields kept for compatibility (hidden)
    famsize: "GT3",
    Pstatus: "T",
    Mjob: "teacher",
    Fjob: "teacher",
    reason: "course",
    guardian: "mother",
    schoolsup: "no",
    famsup: "yes",
    paid: "no",
    activities: "yes",
    nursery: "yes",
    romantic: "no",
    famrel: 4,
    freetime: 3,
    goout: 3,
  })

  const [showAdvanced, setShowAdvanced] = useState(false)
  const [touched, setTouched] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState(null)

  const errors = useMemo(() => validate(form), [form])
  const isValid = Object.keys(errors).length === 0
  const payload = useMemo(() => ({ ...form }), [form])

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const touch = (k) => setTouched((p) => ({ ...p, [k]: true }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setResult(null)

    // Touch all fields to show errors
    const all = {}
    Object.keys(form).forEach((k) => (all[k] = true))
    setTouched(all)

    if (!isValid) {
      setLoading(false)
      setError("Please fix the highlighted fields before predicting.")
      return
    }

    try {
      const res = await fetch(SPRING_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const t = await res.text()
        throw new Error(`API error ${res.status}: ${t}`)
      }

      const data = await res.json()

      const pred = Number(data.predicted_g3)
      const low = data.interval_95_low !== undefined ? Number(data.interval_95_low) : null
      const high = data.interval_95_high !== undefined ? Number(data.interval_95_high) : null
      const rmse = data.rmse_cv !== undefined ? Number(data.rmse_cv) : null

      setResult({
        predicted_g3: pred,
        interval_95_low: low,
        interval_95_high: high,
        rmse_cv: rmse,
        interval_note: data.interval_note || "",
      })

      // History for Dashboard
      const history = JSON.parse(localStorage.getItem("pred_history") || "[]")
      history.unshift({
        time: new Date().toLocaleString(),
        input: {
          age: form.age,
          studytime: form.studytime,
          failures: form.failures,
          absences: form.absences,
        },
        predicted_g3: pred,
      })
      localStorage.setItem("pred_history", JSON.stringify(history.slice(0, 8)))
    } catch (err) {
      setError(err?.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card hero" style={{ padding: 18 }}>
        <h1 className="h1">Prediction Tool (Bias-Reduced)</h1>
        <p className="p">
          Sensitive/proxy attributes (sex, address, school) are excluded. Predictions are based on academic and behavioural factors.
        </p>

        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <span className="badge">Ethical design</span>
          <span className="badge">No demographics</span>
          <span className="badge">Uncertainty ready</span>
        </div>
      </div>

      {/* Result */}
      <div style={{ marginTop: 14 }}>
        {error && (
          <div className="card" style={{ background: "#fff7ed", borderColor: "rgba(245,158,11,0.35)" }}>
            <div style={{ fontWeight: 950, color: "#9a3412" }}>Action needed</div>
            <div style={{ marginTop: 8, color: "#9a3412" }}>{error}</div>
          </div>
        )}

        {result && (
          <div className="card" style={{ background: "#ecfdf5", borderColor: "rgba(16,185,129,0.35)", padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 950, color: "#065f46" }}>Predicted Final Grade (G3)</div>
                <div style={{ fontSize: 40, fontWeight: 950, color: "#065f46", marginTop: 6 }}>
                  {result.predicted_g3.toFixed(2)}
                </div>
              </div>

              <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                {result.interval_95_low !== null && result.interval_95_high !== null && (
                  <span className="badge" style={{ background: "white" }}>
                    95% interval: {result.interval_95_low.toFixed(2)} – {result.interval_95_high.toFixed(2)}
                  </span>
                )}
                {result.rmse_cv !== null && (
                  <span className="badge" style={{ background: "white" }}>
                    RMSE(CV): {result.rmse_cv.toFixed(3)}
                  </span>
                )}
                {result.interval_note && <div style={{ fontSize: 12, color: "#065f46" }}>{result.interval_note}</div>}
              </div>
            </div>

            <div style={{ marginTop: 10, fontSize: 13, color: "#065f46" }}>
              <CheckCircle2 size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />
              Tip: fewer absences and higher study time usually increase predicted grade.
            </div>
          </div>
        )}
      </div>

      {/* Form */}
      <form onSubmit={submit} style={{ marginTop: 14 }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 950, color: "var(--text)" }}>Input Features</div>
              <div className="p" style={{ marginTop: 6 }}>Use quick-fill examples or enter your own values.</div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <select
                className="input"
                style={{ minWidth: 230 }}
                defaultValue=""
                onChange={(e) => {
                  const key = e.target.value
                  if (!key) return
                  setForm((prev) => ({ ...prev, ...PROFILES[key] }))
                  setResult(null)
                  setError("")
                }}
              >
                <option value="">Quick-fill examples…</option>
                {Object.keys(PROFILES).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>

              <span className="badge">{isValid ? "Form valid" : "Validation required"}</span>

              <button type="button" className="btn" onClick={() => setShowAdvanced((v) => !v)}>
                {showAdvanced ? "Hide Advanced" : "Show Advanced"}
              </button>
            </div>
          </div>

          <div style={{ marginTop: 14 }} className="grid-3">
            <div>
              <InputLabel title="Age" hint={ranges.age.hint} />
              <input
                className="input"
                type="number"
                value={form.age}
                onChange={(e) => set("age", Number(e.target.value))}
                onBlur={() => {
                  touch("age")
                  set("age", clamp(form.age, ranges.age.min, ranges.age.max))
                }}
              />
              <FieldError msg={touched.age ? errors.age : ""} />
            </div>

            <div>
              <InputLabel title="Internet at home" hint="Connectivity support" />
              <select className="input" value={form.internet} onChange={(e) => set("internet", e.target.value)} onBlur={() => touch("internet")}>
                <option value="yes">yes</option>
                <option value="no">no</option>
              </select>
              <FieldError msg={touched.internet ? errors.internet : ""} />
            </div>

            <div>
              <InputLabel title="Higher education plan" hint="Motivation indicator" />
              <select className="input" value={form.higher} onChange={(e) => set("higher", e.target.value)} onBlur={() => touch("higher")}>
                <option value="yes">yes</option>
                <option value="no">no</option>
              </select>
              <FieldError msg={touched.higher ? errors.higher : ""} />
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="section-title">Study</div>
            <div style={{ marginTop: 10 }} className="grid-3">
              <div>
                <InputLabel title="Study time" hint={ranges.studytime.hint} />
                <input
                  className="input"
                  type="number"
                  value={form.studytime}
                  onChange={(e) => set("studytime", Number(e.target.value))}
                  onBlur={() => {
                    touch("studytime")
                    set("studytime", clamp(form.studytime, ranges.studytime.min, ranges.studytime.max))
                  }}
                />
                <FieldError msg={touched.studytime ? errors.studytime : ""} />
              </div>

              <div>
                <InputLabel title="Failures" hint={ranges.failures.hint} />
                <input
                  className="input"
                  type="number"
                  value={form.failures}
                  onChange={(e) => set("failures", Number(e.target.value))}
                  onBlur={() => {
                    touch("failures")
                    set("failures", clamp(form.failures, ranges.failures.min, ranges.failures.max))
                  }}
                />
                <FieldError msg={touched.failures ? errors.failures : ""} />
              </div>

              <div>
                <InputLabel title="Absences" hint={ranges.absences.hint} />
                <input
                  className="input"
                  type="number"
                  value={form.absences}
                  onChange={(e) => set("absences", Number(e.target.value))}
                  onBlur={() => {
                    touch("absences")
                    set("absences", clamp(form.absences, ranges.absences.min, ranges.absences.max))
                  }}
                />
                <FieldError msg={touched.absences ? errors.absences : ""} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="section-title">Lifestyle</div>
            <div style={{ marginTop: 10 }} className="grid-3">
              <div>
                <InputLabel title="Weekday alcohol (Dalc)" hint={ranges.Dalc.hint} />
                <input
                  className="input"
                  type="number"
                  min="0"
                  max="5"
                  value={form.Dalc}
                  onChange={(e) => set("Dalc", Number(e.target.value))}
                  onBlur={() => {
                    touch("Dalc")
                    set("Dalc", clamp(form.Dalc, ranges.Dalc.min, ranges.Dalc.max))
                  }}
                />
                <FieldError msg={touched.Dalc ? errors.Dalc : ""} />
              </div>

              <div>
                <InputLabel title="Weekend alcohol (Walc)" hint={ranges.Walc.hint} />
                <input
                  className="input"
                  type="number"
                  min="0"
                  max="5"
                  value={form.Walc}
                  onChange={(e) => set("Walc", Number(e.target.value))}
                  onBlur={() => {
                    touch("Walc")
                    set("Walc", clamp(form.Walc, ranges.Walc.min, ranges.Walc.max))
                  }}
                />
                <FieldError msg={touched.Walc ? errors.Walc : ""} />
              </div>

              <div>
                <InputLabel title="Health" hint={ranges.health.hint} />
                <input
                  className="input"
                  type="number"
                  value={form.health}
                  onChange={(e) => set("health", Number(e.target.value))}
                  onBlur={() => {
                    touch("health")
                    set("health", clamp(form.health, ranges.health.min, ranges.health.max))
                  }}
                />
                <FieldError msg={touched.health ? errors.health : ""} />
              </div>
            </div>
          </div>

          {showAdvanced && (
            <div style={{ marginTop: 16 }}>
              <div className="section-title">Advanced (optional)</div>
              <div className="p" style={{ marginTop: 6 }}>
                Medu/Fedu are ordinal levels from the dataset (0–4), not years of education.
              </div>

              <div style={{ marginTop: 10 }} className="grid-3">
                <div>
                  <InputLabel title="Mother education (Medu)" hint="0–4 ordinal level" />
                  <EduSelect value={form.Medu} onChange={(v) => set("Medu", v)} />
                </div>

                <div>
                  <InputLabel title="Father education (Fedu)" hint="0–4 ordinal level" />
                  <EduSelect value={form.Fedu} onChange={(v) => set("Fedu", v)} />
                </div>

                <div>
                  <InputLabel title="Travel time" hint={ranges.traveltime.hint} />
                  <input
                    className="input"
                    type="number"
                    value={form.traveltime}
                    onChange={(e) => set("traveltime", Number(e.target.value))}
                    onBlur={() => set("traveltime", clamp(form.traveltime, ranges.traveltime.min, ranges.traveltime.max))}
                  />
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Predicting…" : "Predict G3"}
            </button>
            <button className="btn" type="button" onClick={() => { setResult(null); setError(""); setTouched({}); }}>
              Clear Result
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
