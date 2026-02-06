import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Dashboard from "./pages/Dashboard"
import Predict from "./pages/Predict"
import Insights from "./pages/Insights"
import UserGuide from "./pages/UserGuide"


export default function App() {
  return (
    <BrowserRouter>
      {/* Page wrapper */}
      <div style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg)"
      }}>
        <Navbar />

        {/* Main content grows to push footer down */}
        <main style={{
          flex: 1,
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "24px 18px"
        }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/guide" element={<UserGuide />} />

          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  )
}
