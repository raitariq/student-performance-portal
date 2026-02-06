import { NavLink } from "react-router-dom"
import { LayoutDashboard, Sparkles, BarChart3, BookOpen } from "lucide-react"

const navItemStyle = ({ isActive }) => ({


  textDecoration: "none",
  color: "white",
  fontWeight: 800,
  fontSize: 14,
  padding: "10px 14px",
  borderRadius: 14,
  display: "inline-flex",
  alignItems: "center",
  gap: 8,

  border: isActive
    ? "1px solid rgba(255,255,255,0.35)"
    : "1px solid transparent",

  background: isActive
    ? "rgba(255,255,255,0.18)"
    : "transparent",

  boxShadow: isActive
    ? "0 0 0 4px rgba(255,255,255,0.08)"
    : "none",

  transition:
    "background .18s ease, transform .18s ease, border-color .18s ease, box-shadow .18s ease",
})





export default function Navbar() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "linear-gradient(90deg, #4f46e5, #0ea5e9)",
        borderBottom: "1px solid rgba(255,255,255,0.18)",
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "14px 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              background: "rgba(255,255,255,0.18)",
              border: "1px solid rgba(255,255,255,0.22)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Sparkles size={18} color="white" />
          </div>

          <div style={{ lineHeight: 1 }}>
            <div style={{ color: "white", fontWeight: 950, letterSpacing: 0.3, fontSize: 16 }}>
              SPP Portal
            </div>
            <div style={{ color: "rgba(255,255,255,0.80)", fontSize: 12, fontWeight: 700, marginTop: 3 }}>
              Student Performance Prediction
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <NavLink to="/" style={navItemStyle}>
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>

          <NavLink to="/predict" style={navItemStyle}>
            <Sparkles size={16} />
            Prediction
          </NavLink>

          <NavLink to="/insights" style={navItemStyle}>
            <BarChart3 size={16} />
            Insights
          </NavLink>

          <NavLink to="/guide" style={navItemStyle}>
            <BookOpen size={16} />
            User Guide
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
