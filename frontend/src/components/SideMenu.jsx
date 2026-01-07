function SideMenu({ setActive, active }) {
  const btn = (id, label) => (
    <div
      onClick={() => setActive(id)}
      style={{
        padding: "12px",
        cursor: "pointer",
        background: active === id ? "#111" : "transparent",
        borderLeft: active === id ? "3px solid #00ff9c" : "3px solid transparent",
      }}
    >
      {label}
    </div>
  )

  return (
    <div
      style={{
        width: "200px",
        borderRight: "1px solid #222",
        paddingTop: "10px",
      }}
    >
      {btn("services", "🧩 Services")}
      {btn("history", "🕒 History")}
      {btn("logs", "📜 Logs")}
      {btn("cost", "💰 Cost")}
    </div>
  )
}

export default SideMenu
