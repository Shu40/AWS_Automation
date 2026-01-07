import { useEffect, useState } from "react"
import jsPDF from "jspdf"

import ResourceCard from "../components/ResourceCard"
import EC2Graph from "../components/EC2Graph"
import CostCard from "../components/CostCard"
import CostTrendGraph from "../components/CostTrendGraph"
import CompareCostGraph from "../components/CompareCostGraph"
import AdminPanel from "../components/AdminPanel"


function Dashboard() {
  const [report, setReport] = useState(null)
  const [history, setHistory] = useState([])
  const [selected, setSelected] = useState([])
  const [fixing, setFixing] = useState(false)
  const [preview, setPreview] = useState(null)

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
    const r = localStorage.getItem("cloudops_report")
    const h = localStorage.getItem("scan_history")
    if (r) setReport(JSON.parse(r))
    if (h) setHistory(JSON.parse(h))
  }, [])

  const safeLen = (obj, key) =>
    obj && obj[key] ? obj[key].length : 0

  /* ---------------- AUTO RESCAN ---------------- */
  function runAutoScan() {
    const es = new EventSource("http://127.0.0.1:8000/scan-stream")
    es.onmessage = (e) => {
      if (e.data.startsWith("REPORT::")) {
        const newReport = JSON.parse(e.data.replace("REPORT::", ""))
        localStorage.setItem("cloudops_report", JSON.stringify(newReport))

        const prev =
          JSON.parse(localStorage.getItem("scan_history")) || []

        const updated = [
          { time: new Date().toLocaleString(), report: newReport },
          ...prev,
        ].slice(0, 10)

        localStorage.setItem("scan_history", JSON.stringify(updated))
        setReport(newReport)
        setHistory(updated)
        setSelected([])
        es.close()
      }
    }
  }

  /* ---------------- DELETE ---------------- */
  async function deleteUnusedEBS() {
    if (!window.confirm("Delete ALL unused EBS volumes?")) return
    await fetch("http://127.0.0.1:8000/delete/ebs-unused", { method: "POST" })
    runAutoScan()
  }

  async function deleteStoppedEC2() {
    if (!window.confirm("Terminate ALL stopped EC2 instances?")) return
    await fetch("http://127.0.0.1:8000/delete/ec2-stopped", { method: "POST" })
    runAutoScan()
  }

  /* ---------------- SECURITY DRY RUN ---------------- */
  async function securityDryRun() {
    const res = await fetch("http://127.0.0.1:8000/security/dry-run")
    const data = await res.json()
    setPreview(data)
  }

  /* ---------------- SECURITY AUTO FIX ---------------- */
  async function autoFixSecurity() {
    if (!window.confirm("Apply automatic security fixes?")) return
    setFixing(true)
    await fetch("http://127.0.0.1:8000/security/auto-fix", { method: "POST" })
    setFixing(false)
    setPreview(null)
    runAutoScan()
  }

  /* ---------------- HISTORY SELECT ---------------- */
  function toggleSelect(idx) {
    setSelected((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx)
      if (prev.length === 2) return prev
      return [...prev, idx]
    })
  }

  const activeReport =
    selected.length === 1 ? history[selected[0]]?.report : report

  const compare =
    selected.length === 2
      ? {
          a: history[selected[0]]?.report,
          b: history[selected[1]]?.report,
        }
      : null

  /* ---------------- SECURITY DATA ---------------- */
  const security = activeReport?.security || {}
  const publicS3 = safeLen(security, "PUBLIC_S3")
  const openSG = safeLen(security, "OPEN_SG")
  const publicEC2 = safeLen(security, "PUBLIC_EC2")

  /* ---------------- SEVERITY ---------------- */
  const severityScore =
    publicS3 * 5 + openSG * 10 + publicEC2 * 15

  const severity =
    severityScore > 40
      ? "HIGH"
      : severityScore > 15
      ? "MEDIUM"
      : "LOW"

  useEffect(() => {
    if (severity === "HIGH") {
      alert("⚠️ HIGH SECURITY RISK DETECTED!")
    }
  }, [severity])

  /* ---------------- COMPLIANCE ---------------- */
  const compliance = [
    { name: "NIST", status: severity === "LOW" },
    { name: "CIS Benchmarks", status: publicS3 === 0 },
    { name: "ISO 27001", status: openSG === 0 },
  ]

  /* ---------------- COMPLIANCE PDF ---------------- */
  function exportCompliancePDF() {
    const doc = new jsPDF()
    doc.text("CloudOps Guardian - Compliance Report", 20, 20)

    let y = 35
    compliance.forEach((c) => {
      doc.text(`${c.name}: ${c.status ? "PASS" : "FAIL"}`, 20, y)
      y += 10
    })

    doc.text(`Severity Level: ${severity}`, 20, y + 10)
    doc.save("compliance_report.pdf")
  }

  /* ---------------- RESOURCE CARDS ---------------- */
  const cards = [
    { name: "EC2 Running", count: safeLen(activeReport?.active, "EC2_RUNNING"), type: "active" },
    { name: "EC2 Stopped", count: safeLen(activeReport?.active, "EC2_STOPPED"), type: "unused", onDelete: deleteStoppedEC2 },
    { name: "S3 Buckets", count: safeLen(activeReport?.active, "S3"), type: "active" },
    { name: "EBS Attached", count: safeLen(activeReport?.active, "EBS"), type: "active" },
    { name: "Unused EBS", count: safeLen(activeReport?.unused, "EBS"), type: "unused", onDelete: deleteUnusedEBS },
    { name: "EBS Snapshots", count: safeLen(activeReport?.unused, "SNAPSHOT"), type: "unused" },
    { name: "ECS Services", count: safeLen(activeReport?.active, "ECS"), type: "active" },
    { name: "VPC", count: safeLen(activeReport?.active, "VPC"), type: "active" },
    { name: "Subnets", count: safeLen(activeReport?.active, "SUBNET"), type: "active" },
    { name: "Route Tables", count: safeLen(activeReport?.active, "ROUTE_TABLE"), type: "active" },
    { name: "Internet Gateway", count: safeLen(activeReport?.active, "IGW"), type: "active" },
    { name: "CloudWatch Logs", count: safeLen(activeReport?.active, "CLOUDWATCH"), type: "active" },
  ]

  const running = safeLen(activeReport?.active, "EC2_RUNNING")
  const stopped = safeLen(activeReport?.active, "EC2_STOPPED")

  /* ---------------- UI ---------------- */
  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "#fff", padding: "30px" }}>
      <AdminPanel />
      <h1 style={{ color: "#ff2a2a" }}>☁️ CloudOps Guardian</h1>
      <a href="/scan" style={{ color: "#00ff9c" }}>➜ Run Live Scan</a>
       

      {/* RESOURCE GRID */}
      <div style={{ marginTop: "25px", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "15px" }}>
        {cards.map((c) => (
          <ResourceCard key={c.name} {...c} />
        ))}
      </div>

      {/* GRAPHS */}
      <div style={{ marginTop: "35px", display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "20px" }}>
        <EC2Graph running={running} stopped={stopped} />

        {activeReport?.cost && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
            {Object.entries(activeReport.cost.breakdown).map(([k, v]) => (
              <CostCard key={k} title={k} amount={v.toFixed(2)} currency="$" />
            ))}
            <CostCard title="Total USD" amount={activeReport.cost.total_usd} currency="$" />
            <CostCard title="Total INR" amount={activeReport.cost.total_inr} currency="₹" />
            <CostTrendGraph />
          </div>
        )}
      </div>

      {/* SECURITY */}
      <h2 style={{ marginTop: "40px", color: "#ff5555" }}>🔐 Security</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "15px" }}>
        <ResourceCard name="Public S3 Buckets" count={publicS3} type="unused" />
        <ResourceCard name="Open Security Groups" count={openSG} type="unused" />
        <ResourceCard name="Public EC2 Instances" count={publicEC2} type="unused" />
      </div>

      <p style={{ marginTop: "10px" }}>
        Severity: <strong style={{ color: severity === "HIGH" ? "red" : severity === "MEDIUM" ? "orange" : "lightgreen" }}>{severity}</strong>
      </p>

      <button onClick={securityDryRun} style={{ marginRight: "10px" }}>
        🔍 Dry Run
      </button>

      <button onClick={autoFixSecurity} disabled={fixing}>
        {fixing ? "Fixing..." : "🔧 Auto Fix"}
      </button>

      {preview && (
        <pre style={{ marginTop: "10px", background: "#111", padding: "10px" }}>
          {JSON.stringify(preview, null, 2)}
        </pre>
      )}

      {/* COMPLIANCE */}
      <h2 style={{ marginTop: "40px", color: "#00ff9c" }}>📜 Compliance</h2>

      {compliance.map((c) => (
        <div key={c.name}>
          {c.name}:{" "}
          <span style={{ color: c.status ? "lightgreen" : "red" }}>
            {c.status ? "PASS" : "FAIL"}
          </span>
        </div>
      ))}

      <button onClick={exportCompliancePDF} style={{ marginTop: "10px" }}>
        📄 Export Compliance PDF
      </button>

      {/* COMPARE */}
      {compare && (
        <div style={{ marginTop: "30px" }}>
          <CompareCostGraph a={compare.a} b={compare.b} />
        </div>
      )}

      {/* HISTORY */}
      <h2 style={{ marginTop: "40px", color: "#00ff9c" }}>🕒 Scan History</h2>

      {history.map((h, i) => (
        <div
          key={i}
          onClick={() => toggleSelect(i)}
          style={{
            marginTop: "8px",
            padding: "10px",
            cursor: "pointer",
            background: selected.includes(i) ? "#122" : "#0f0f0f",
          }}
        >
          <strong>{h.time}</strong>
        </div>
      ))}
    </div>
  )
}

export default Dashboard
