import { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ScamMonitor from './pages/ScamMonitor'
import CurrencyCheck from './pages/CurrencyCheck'
import FraudGraph from './pages/FraudGraph'
import CitizenPortal from './pages/CitizenPortal'
import AlertBanner from './components/AlertBanner'
import './index.css'

const NAV_ITEMS = [
  { path: '/',          icon: '🛡️',  label: 'Command Center',    badge: null },
  { path: '/scam',      icon: '📞',  label: 'Scam Monitor',       badge: 'LIVE' },
  { path: '/currency',  icon: '💵',  label: 'Currency Check',     badge: null },
  { path: '/graph',     icon: '🕸️',  label: 'Fraud Network',      badge: null },
  { path: '/citizen',   icon: '🌐',  label: 'Citizen Portal',     badge: null },
]

function Sidebar() {
  const location = useLocation()
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>SafeShield AI</h1>
        <p>ET Hackathon 2026 · MHA</p>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {item.badge && <span className="sidebar-badge">{item.badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div style={{ marginBottom: 6 }}>
          <span className="status-dot" />
          All systems operational
        </div>
        <div style={{ fontSize: 10, lineHeight: 1.4, color: 'var(--text-muted)' }}>
          Cyber Crime Helpline<br />
          <strong style={{ color: 'var(--accent-red)', fontSize: 14 }}>1930</strong>
        </div>
      </div>
    </aside>
  )
}

export default function App() {
  const [alert, setAlert] = useState(null)

  function showAlert(msg) {
    setAlert(msg)
    setTimeout(() => setAlert(null), 8000)
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          {alert && <AlertBanner message={alert} onClose={() => setAlert(null)} />}
          <Routes>
            <Route path="/"         element={<Dashboard />} />
            <Route path="/scam"     element={<ScamMonitor onAlert={showAlert} />} />
            <Route path="/currency" element={<CurrencyCheck />} />
            <Route path="/graph"    element={<FraudGraph />} />
            <Route path="/citizen"  element={<CitizenPortal />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
