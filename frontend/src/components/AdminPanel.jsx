import { useState } from "react"
import adminImg from "../assets/shubham2.jpeg"

function AdminTogglePanel() {
  const [open, setOpen] = useState(false)

  return (
    <div style={wrap}>
      {/* SMALL BAR */}
      <div style={bar} onClick={() => setOpen(!open)}>
        <img src={adminImg} alt="admin" style={smallImg} />
        <span style={{ marginLeft: "8px" }}>Admin</span>
        <span style={{ marginLeft: "8px", opacity: 0.6 }}>
          {open ? "▲" : "▼"}
        </span>
      </div>

      {/* EXPANDED PORTFOLIO */}
      {open && (
        <div style={panel}>
          <div style={profile}>
            <div style={imgWrap}>
              <img src={adminImg} alt="admin" style={bigImg} />
              <div style={ring}></div>
            </div>

            <div>
              <div style={name}>Shubham Kumar</div>
              <div style={info}>📞 9263884941</div>
              <div style={info}>✉️ jin342183@gmail.com</div>
            </div>
          </div>

          <div style={tag}>
            Ultra Hacker Portfolio
          </div>
        </div>
      )}
    </div>
  )
}

/* ================= STYLES ================= */

const wrap = {
  marginBottom: "15px",
}

const bar = {
  display: "inline-flex",
  alignItems: "center",
  cursor: "pointer",
  padding: "6px 12px",
  borderRadius: "20px",
  border: "1px solid #00ff9c",
  background: "rgba(0,0,0,0.6)",
  color: "#00ff9c",
  fontSize: "13px",
}

const smallImg = {
  width: "26px",
  height: "26px",
  borderRadius: "50%",
  objectFit: "cover",
}

const panel = {
  marginTop: "10px",
  padding: "16px",
  borderRadius: "14px",
  border: "1px solid #ff2a2a",
  background: "rgba(0,0,0,0.75)",
  boxShadow: "0 0 30px rgba(255,42,42,.25)",
  animation: "fadeSlide .35s ease",
}

const profile = {
  display: "flex",
  alignItems: "center",
  gap: "18px",
}

const imgWrap = {
  position: "relative",
  width: "90px",
  height: "90px",
}

const bigImg = {
  width: "90px",
  height: "90px",
  borderRadius: "50%",
  objectFit: "cover",
  position: "relative",
  zIndex: 2,
}

const ring = {
  position: "absolute",
  inset: "-5px",
  borderRadius: "50%",
  border: "2px solid #00ff9c",
  animation: "spin 7s linear infinite",
}

const name = {
  fontSize: "18px",
  fontWeight: "bold",
  color: "#00ff9c",
}

const info = {
  fontSize: "14px",
  color: "#9fffe0",
}

const tag = {
  marginTop: "12px",
  fontSize: "13px",
  color: "#ff2a2a",
  border: "1px dashed #ff2a2a",
  display: "inline-block",
  padding: "4px 10px",
  borderRadius: "14px",
}

/* ================= ANIMATION ================= */
const style = document.createElement("style")
style.innerHTML = `
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes fadeSlide {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}
`
document.head.appendChild(style)

export default AdminTogglePanel
