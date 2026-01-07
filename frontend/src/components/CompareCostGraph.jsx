function CompareCostGraph({ a, b }) {
  if (!a || !b) return null

  const points = [
    { label: "Before", y: a.cost.total_usd },
    { label: "After", y: b.cost.total_usd },
  ]

  const maxY = Math.max(...points.map(p => p.y)) + 5
  const scaleY = 120 / maxY

  const yPos = (v) => 160 - v * scaleY

  return (
    <div
      style={{
        background: "#0b0b0b",
        padding: "15px",
        borderRadius: "12px",
        border: "1px solid #ff2a2a",
        boxShadow: "0 0 25px rgba(255,42,42,.4)",
      }}
    >
      <h3 style={{ color: "#ff2a2a" }}>📉 Cost Compare</h3>

      <svg width="300" height="180">
        {/* Axis */}
        <line x1="40" y1="160" x2="260" y2="160" stroke="#444" />
        <line x1="40" y1="20" x2="40" y2="160" stroke="#444" />

        {/* Before */}
        <line
          x1="80"
          y1={yPos(points[0].y)}
          x2="80"
          y2="160"
          stroke="#ff2a2a"
          strokeWidth="8"
        />

        {/* After */}
        <line
          x1="180"
          y1={yPos(points[1].y)}
          x2="180"
          y2="160"
          stroke="#00ff9c"
          strokeWidth="8"
        />

        {/* Labels */}
        <text x="60" y="175" fill="#aaa" fontSize="12">Before</text>
        <text x="160" y="175" fill="#aaa" fontSize="12">After</text>
      </svg>

      <div style={{ fontSize: "13px", color: "#aaa" }}>
        Saved: ${(points[0].y - points[1].y).toFixed(2)}
      </div>
    </div>
  )
}

export default CompareCostGraph
