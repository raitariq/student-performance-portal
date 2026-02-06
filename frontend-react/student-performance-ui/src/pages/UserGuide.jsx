import { Terminal, Server, MousePointerClick, Bug, CheckCircle2 } from "lucide-react"

function GuideCard({ icon, title, children }) {
  return (
    <div className="card" style={{ height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="kpi-icon">{icon}</div>
        <div>
          <div style={{ fontWeight: 950, color: "var(--text)" }}>{title}</div>
          <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>Step-by-step instructions</div>
        </div>
      </div>
      <div style={{ marginTop: 12, color: "#334155", lineHeight: 1.7 }}>{children}</div>
    </div>
  )
}

function CodeBlock({ children }) {
  return (
    <div
      style={{
        marginTop: 10,
        borderRadius: 14,
        border: "1px solid var(--border)",
        background: "#0b1220",
        color: "white",
        padding: 12,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 12,
        overflowX: "auto",
      }}
    >
      {children}
    </div>
  )
}

export default function UserGuide() {
  return (
    <div>
      <div className="card hero" style={{ padding: 18 }}>
        <h1 className="h1">User Guide</h1>
        <p className="p">
          How to run and use the Student Performance Prediction Portal (React + Spring Boot + FastAPI).
        </p>

        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <span className="badge">Ports: 5173 / 8080 / 8000</span>
          <span className="badge">Backend required for prediction</span>
          <span className="badge">Prepared by Tariq Bashir</span>
        </div>
      </div>

      <div style={{ marginTop: 14 }} className="grid-2">
        <GuideCard icon={<Terminal size={18} />} title="Start Python ML service (FastAPI)">
          Run these commands:
          <CodeBlock>
            cd ~/student-performance-portal/ml-python-service/student-performance-ml{"\n"}
            venv/bin/python -m uvicorn api:app --reload --port 8000
          </CodeBlock>
          Check:
          <CodeBlock>
            curl -i http://127.0.0.1:8000/health
          </CodeBlock>
        </GuideCard>

        <GuideCard icon={<Server size={18} />} title="Start Spring Boot API">
          Run from your Spring Boot project:
          <CodeBlock>
            cd ~/student-performance-portal/backend-springboot/student-performance-api{"\n"}
            ./mvnw spring-boot:run
          </CodeBlock>
          Check:
          <CodeBlock>
            curl -i http://localhost:8080/api/ml-health
          </CodeBlock>
        </GuideCard>
      </div>

      <div style={{ marginTop: 50 }} className="grid-2">
        <GuideCard icon={<MousePointerClick size={18} />} title="Start React Frontend">
          Run:
          <CodeBlock>
            cd ~/student-performance-portal/frontend-react/student-performance-ui{"\n"}
            npm run dev
          </CodeBlock>
          Then open:
          <CodeBlock>http://localhost:5173</CodeBlock>
        </GuideCard>

        <GuideCard icon={<CheckCircle2 size={18} />} title="How to use the portal">
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li><b>Dashboard:</b> Model summary + API status</li>
            <li><b>Prediction Tool:</b> Fill inputs and click <b>Generate Prediction</b></li>
            <li><b>Insights:</b> Review charts and model comparison</li>
          </ul>
        </GuideCard>
      </div>

      <div style={{ marginTop: 50 }} className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="kpi-icon"><Bug size={18} /></div>
          <div>
            <div style={{ fontWeight: 950 }}>Troubleshooting</div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>Common issues and fixes</div>
          </div>
        </div>

        <div style={{ marginTop: 12, color: "#334155", lineHeight: 1.8 }}>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li><b>CORS error in browser:</b> Ensure Spring controller has <b>@CrossOrigin(origins="http://localhost:5173")</b>.</li>
            <li><b>500 Internal Server Error:</b> Usually Python service is not running on port <b>8000</b>.</li>
            <li><b>Connection refused:</b> Check ports and terminals; keep services running.</li>
            <li><b>Module not found:</b> Run <b>npm install</b> (frontend) or install Python deps in venv.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
