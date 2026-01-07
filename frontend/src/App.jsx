import { BrowserRouter, Routes, Route } from "react-router-dom"
import Dashboard from "./pages/Dashboard"
import LiveScan from "./pages/LiveScan"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/scan" element={<LiveScan />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
