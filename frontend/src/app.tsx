import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SetupPage from './pages/SetupPage'
import LivePage from './pages/LivePage'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<SetupPage />} />
          <Route path="/live" element={<LivePage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
