import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import scanMusic from "../assets/scan1.mp3"

function LiveScan() {
  const [logs, setLogs] = useState([])
  const [progress, setProgress] = useState(0)
  const [scanning, setScanning] = useState(false)
  const [wave, setWave] = useState(0)

  // 🔹 fake resource progress
  const [resources, setResources] = useState({
    EC2: 0,
    S3: 0,
    EBS: 0,
    SG: 0,
  })

  const ref = useRef(null)
  const audioRef = useRef(null)
  const navigate = useNavigate()

  /* ---------------- START SCAN ---------------- */
  function startScan() {
    setLogs([])
    setProgress(0)
    setScanning(true)

    setResources({ EC2: 0, S3: 0, EBS: 0, SG: 0 })

    // 🎵 AUDIO (USER CLICK BOUND)
    audioRef.current = new Audio(scanMusic)
    audioRef.current.loop = true
    audioRef.current.volume = 0.35
    audioRef.current.play().catch(() => {})

    const es = new EventSource("http://127.0.0.1:8000/scan-stream")

    // overall progress
    const progInterval = setInterval(() => {
      setProgress((p) => (p < 92 ? p + 1 : p))
    }, 160)

    // resource-wise fake progress
    const resInterval = setInterval(() => {
      setResources((r) => ({
        EC2: Math.min(r.EC2 + Math.random() * 3, 100),
        S3: Math.min(r.S3 + Math.random() * 2.5, 100),
        EBS: Math.min(r.EBS + Math.random() * 2, 100),
        SG: Math.min(r.SG + Math.random() * 1.8, 100),
      }))
    }, 400)

    es.onmessage = (e) => {
      if (!e.data) return
      const msg = e.data.trim()

      if (msg.startsWith("REPORT::")) {
        const report = JSON.parse(msg.replace("REPORT::", ""))

        const history =
          JSON.parse(localStorage.getItem("scan_history")) || []

        history.unshift({
          time: new Date().toLocaleString(),
          report,
        })

        localStorage.setItem(
          "scan_history",
          JSON.stringify(history.slice(0, 10))
        )

        localStorage.setItem(
          "cloudops_report",
          JSON.stringify(report)
        )

        clearInterval(progInterval)
        clearInterval(resInterval)
        setProgress(100)

        // stop music
        audioRef.current?.pause()
        audioRef.current.currentTime = 0

        es.close()
        setTimeout(() => navigate("/"), 800)
        return
      }

      if (msg !== "DONE") {
        setLogs((p) => [...p, msg])
      }
    }

    es.onerror = () => {
      clearInterval(progInterval)
      clearInterval(resInterval)
      audioRef.current?.pause()
      es.close()
    }
  }

  /* ---------------- AUTO SCROLL ---------------- */
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [logs])

  /* ---------------- WAVE GRAPH ---------------- */
  useEffect(() => {
    if (!scanning) return
    const i = setInterval(() => setWave((w) => w + 0.15), 50)
    return () => clearInterval(i)
  }, [scanning])

  function buildPath() {
    let d = "M 0 60 "
    for (let x = 0; x <= 300; x += 10) {
      const y = 60 + Math.sin(x / 40 + wave) * 12
      d += `L ${x} ${y} `
    }
    return d
  }

  return (
    <div style={page}>
      <h2>🖥️ Live AWS Scan</h2>

      <button onClick={startScan} style={btn} disabled={scanning}>
        {scanning ? "Scanning..." : "Start Scan"}
      </button>

      {scanning && (
        <>
          <p style={{ fontSize: "14px", color: "#9fffe0" }}>
            🔍 Aapka AWS resource check kiya ja raha hai,  
            <br />
            kripya dhairya banaye rakhe…
          </p>

          {/* PROGRESS */}
          <div style={progressBg}>
            <div style={{ ...progressBar, width: `${progress}%` }} />
          </div>
          <p>Progress: {progress}%</p>

          {/* GRAPH + MUSIC ICON */}
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <svg width="300" height="120">
              <path
                d={buildPath()}
                stroke="#00ff9c"
                strokeWidth="3"
                fill="none"
                style={{ filter: "drop-shadow(0 0 8px #00ff9c)" }}
              />
            </svg>
            <div style={{ fontSize: "26px", animation: "pulse 1.4s infinite" }}>
              🎵
            </div>
          </div>

          {/* RESOURCE BARS */}
          <div style={{ marginTop: "15px" }}>
            {Object.entries(resources).map(([k, v]) => (
              <div key={k} style={{ marginBottom: "8px" }}>
                <small>{k} Scan</small>
                <div style={resBg}>
                  <div style={{ ...resBar, width: `${v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div ref={ref} style={terminal}>
        {logs.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity:.7 }
          50% { transform: scale(1.2); opacity:1 }
          100% { transform: scale(1); opacity:.7 }
        }
      `}</style>
    </div>
  )
}

/* ---------- STYLES ---------- */
const page = {
  background: "#000",
  color: "#00ff9c",
  minHeight: "100vh",
  padding: "30px",
  fontFamily: "monospace",
}

const btn = {
  background: "black",
  border: "1px solid #00ff9c",
  color: "#00ff9c",
  padding: "8px 16px",
  marginBottom: "12px",
  cursor: "pointer",
}

const terminal = {
  border: "1px solid #00ff9c",
  padding: "15px",
  height: "240px",
  marginTop: "20px",
  overflowY: "auto",
}

const progressBg = {
  background: "#122",
  height: "10px",
  borderRadius: "5px",
  overflow: "hidden",
  marginBottom: "5px",
}

const progressBar = {
  height: "10px",
  background: "#00ff9c",
  transition: "width 0.3s",
}

const resBg = {
  background: "#111",
  height: "8px",
  borderRadius: "4px",
  overflow: "hidden",
}

const resBar = {
  height: "8px",
  background: "#00ff9c",
  transition: "width 0.4s",
}

export default LiveScan
