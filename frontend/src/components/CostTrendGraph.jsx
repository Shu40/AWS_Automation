import { useEffect, useState } from "react"

function CostTrendGraph() {
  const [points, setPoints] = useState([])

  useEffect(() => {
    const history =
      JSON.parse(localStorage.getItem("scan_history")) || []

    // last 8 scans ka cost data
    const data = history
      .slice(0, 8)
      .reverse()
      .map((h, i) => ({
        x: i,
        y: h.report?.cost?.total_usd || 0,
      }))

    setPoints(data)
  }, [])

  if (points.length === 0) return null

  const maxY = Math.max(...points.map((p) => p.y)) + 5
  const scaleX = 60
  const scaleY = 120 / maxY

  const path = points
    .map((p, i) => {
      const x = 20 + i * scaleX
      const y = 160 - p.y * scaleY
      return `${i === 0 ? "M" : "L"} ${x} ${y}`
    })
    .join(" ")

  return (
    <div
      style={{
        background: "#0b0b0b",
        padding: "20px",
        borderRadius: "12px",
        border: "1px solid #00ff9c",
        boxShadow: "0 0 25px rgba(0,255,156,0.5)",
      }}
    >
      <h3 style={{ color: "#00ff9c" }}>💰 Cost Trend</h3>

      <svg width="500" height="180">
        {/* Axis */}
        <line x1="20" y1="160" x2="480" y2="160" stroke="#444" />
        <line x1="20" y1="20" x2="20" y2="160" stroke="#444" />

        {/* Cost Line */}
        <path
          d={path}
          fill="none"
          stroke="#00ff9c"
          strokeWidth="3"
          style={{
            filter: "drop-shadow(0 0 8px #00ff9c)",
            animation: "draw 1.2s ease-out",
          }}
        />

        {/* Points */}
        {points.map((p, i) => {
          const x = 20 + i * scaleX
          const y = 160 - p.y * scaleY
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              fill="#ff2a2a"
            />
          )
        })}
      </svg>

      <p style={{ fontSize: "12px", color: "#aaa" }}>
        X → scans | Y → monthly cost ($)
      </p>
    </div>
  )
}

export default CostTrendGraph
