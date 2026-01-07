function LogPanel({ logs }) {
  return (
    <div
      style={{
        background: "#050505",
        border: "1px solid #00ff9c",
        borderRadius: "12px",
        padding: "15px",
        height: "260px",
        overflowY: "auto",
        boxShadow: "0 0 20px rgba(0,255,156,0.3)",
        fontFamily: "monospace",
        color: "#00ff9c",
      }}
    >
      <h4 style={{ marginBottom: "10px" }}>📡 Cloud Logs</h4>

      {logs.length === 0 && (
        <div style={{ color: "#777" }}>
          No logs yet. Run scan.
        </div>
      )}

      {logs.map((l, i) => (
        <div key={i} style={{ fontSize: "13px" }}>
          {l}
        </div>
      ))}
    </div>
  )
}