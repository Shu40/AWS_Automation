import { useState } from "react"


function App() {
  const [active, setActive] = useState("services")

  function renderPanel() {
    if (active === "services") return <ServicePanel />
    if (active === "history") return <HistoryPanel />
    if (active === "logs") return <LogsPanel />
    if (active === "cost") return <CostPanel />
  }

  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "#fff" }}>
      <Navbar />
      <AboutCenter />

      <div style={{ display: "flex" }}>
        <SideMenu setActive={setActive} active={active} />
        <div style={{ flex: 1, padding: "25px" }}>
          {renderPanel()}
        </div>
      </div>
    </div>
  )
}

export default App
