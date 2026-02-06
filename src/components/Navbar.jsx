import { NavLink } from "react-router-dom"

const linkStyle = ({ isActive }) => ({
  textDecoration: "none",
  color: isActive ? "#111827" : "#374151",
  fontWeight: isActive ? 700 : 500,
  padding: "8px 10px",
  borderRadius: "10px",
  background: isActive ? "#f3f4f6" : "transparent"
})

export default function Navbar() {
  return (
    <nav style={{
      padding: "14px 18px",
      borderBottom: "1px solid #e5e7eb",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      position: "sticky",
      top: 0,
      background: "white"
    }}>
      <div style={{ fontWeight: 800 }}>SPP Portal</div>
      <div style={{ display: "flex", gap: "10px" }}>
        <NavLink to="/" style={linkStyle}>Dashboard</NavLink>
        <NavLink to="/predict" style={linkStyle}>Prediction Tool</NavLink>
        <NavLink to="/insights" style={linkStyle}>Model Insights</NavLink>
      </div>
    </nav>
  )
}
