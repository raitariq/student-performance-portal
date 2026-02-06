export default function Footer() {
  return (
    <footer style={{
      padding: "18px",
      borderTop: "1px solid var(--border)",
      textAlign: "center",
      fontSize: "14px",
      color: "var(--muted)",
      background: "white"
    }}>
      <div style={{ fontWeight: 700 }}>
        Prepared by <span style={{ color: "#00533f" }}>Tariq Bashir</span>
      </div>
      <div style={{ marginTop: 4, fontSize: 13 }}>
        MSc Computer Science · Student Performance Prediction Portal
      </div>
    </footer>
  )
}
