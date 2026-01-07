function ResourceCard({ name, count, type, onDelete }) {
  return (
    <div
      style={{
        background: "#0c0c0c",
        padding: "12px",
        borderRadius: "10px",
        borderLeft:
          type === "active"
            ? "3px solid #00ff9c"
            : "3px solid #ff2a2a",
        minHeight: "90px",
      }}
    >
      <div style={{ fontSize: "13px", color: "#ff8b8b" }}>
        {name}
      </div>

      <div style={{ fontSize: "26px", fontWeight: "bold" }}>
        {count}
      </div>

      {onDelete && (
        <button
          onClick={onDelete}
          style={{
            marginTop: "6px",
            background: "black",
            color: "red",
            border: "1px solid red",
            fontSize: "11px",
            cursor: "pointer",
          }}
        >
          Delete
        </button>
      )}
    </div>
  )
}

export default ResourceCard
