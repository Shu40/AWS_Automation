function CostCard({ title, amount, currency }) {
  return (
    <div
      style={{
        background: "#0f0f0f",
        padding: "18px",
        borderRadius: "12px",
        border: "1px solid #ffaa00",
        boxShadow: "0 0 20px rgba(255,170,0,0.4)",
      }}
    >
      <h4 style={{ color: "#ffaa00" }}>{title}</h4>
      <h2>
        {currency} {amount}
      </h2>
    </div>
  )
}

export default CostCard
