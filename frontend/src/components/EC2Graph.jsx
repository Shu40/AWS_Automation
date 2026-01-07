import { useEffect, useState } from "react"

function EC2Graph({ running, stopped }) {
  const [animRun, setAnimRun] = useState(0)
  const [animStop, setAnimStop] = useState(0)

  useEffect(() => {
    let r = 0
    let s = 0

    const interval = setInterval(() => {
      if (r < running) r++
      if (s < stopped) s++
      setAnimRun(r)
      setAnimStop(s)

      if (r >= running && s >= stopped) {
        clearInterval(interval)
      }
    }, 60)

    return () => clearInterval(interval)
  }, [running, stopped])

  return (
    <div
      style={{
        background: "#0b0b0b",
        padding: "20px",
        borderRadius: "12px",
        border: "1px solid #00ff9c",
        boxShadow: "0 0 20px rgba(0,255,156,0.4)",
      }}
    >
      <h3 style={{ color: "#00ff9c" }}>EC2 Status</h3>

      <p>Running</p>
      <div style={barBg}>
        <div
          style={{
            ...barRun,
            width: `${animRun * 40}px`,
          }}
        />
      </div>
      <span>{animRun}</span>

      <p style={{ marginTop: "10px" }}>Stopped</p>
      <div style={barBg}>
        <div
          style={{
            ...barStop,
            width: `${animStop * 40}px`,
          }}
        />
      </div>
      <span>{animStop}</span>
    </div>
  )
}

const barBg = {
  background: "#222",
  height: "12px",
  borderRadius: "6px",
  overflow: "hidden",
}

const barRun = {
  height: "12px",
  background: "#00ff9c",
  transition: "width 0.3s",
}

const barStop = {
  height: "12px",
  background: "#ff2a2a",
  transition: "width 0.3s",
}

export default EC2Graph
