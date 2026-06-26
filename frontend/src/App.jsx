import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ScamMonitor from './pages/ScamMonitor'
import CurrencyCheck from './pages/CurrencyCheck'
import FraudGraph from './pages/FraudGraph'
import CitizenPortal from './pages/CitizenPortal'
import CrimeMap from './pages/CrimeMap'
import LandingPage from './pages/LandingPage'
import Settings from './pages/Settings'
import './index.css'

const NAV_ITEMS = [
  { path: '/dashboard', icon: 'dashboard',    label: 'Dashboard' },
  { path: '/scam',      icon: 'security',     label: 'Scam Monitor' },
  { path: '/currency',  icon: 'payments',     label: 'Currency Check' },
  { path: '/graph',     icon: 'account_tree', label: 'Fraud Graph' },
  { path: '/citizen',   icon: 'groups',       label: 'Citizen Portal' },
  { path: '/map',       icon: 'map',          label: 'Crime Map' },
  { path: '/settings',  icon: 'settings',     label: 'Settings' },
]

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/scam':     'Scam Monitor',
  '/currency': 'Currency Check',
  '/graph':    'Fraud Graph',
  '/citizen':  'Citizen Portal',
  '/map':      'Crime Map',
  '/settings':  'Settings',
}

let globalDark = localStorage.getItem('theme') === 'dark'
if (globalDark) {
  document.documentElement.classList.add('dark')
}

function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-[280px] bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between py-6 px-4 z-50">
      <div className="space-y-8">
        {/* Brand */}
        <div className="px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
            </div>
            <div>
              <h1 className="text-headline-sm font-bold text-primary leading-tight">SafeShield AI</h1>
              <p className="text-label-sm text-on-surface-variant">Public Safety Platform</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="space-y-1">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                isActive
                  ? 'flex items-center gap-4 px-3 py-3 rounded-lg text-primary font-bold border-r-4 border-primary bg-surface-container-low transition-colors'
                  : 'flex items-center gap-4 px-3 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors'
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {item.icon}
                  </span>
                  <span className="text-body-md">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="px-2 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-4 px-3 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-error transition-colors font-semibold animate-pulse"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-body-md">Exit Portal</span>
        </Link>
        <div className="px-3 py-3 bg-surface-container-low rounded-xl border border-outline-variant">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
            <span className="text-label-sm text-on-surface font-semibold">Secure Node</span>
          </div>
          <p className="text-label-sm text-on-surface-variant opacity-70 leading-snug">Connected to MHA I4C · NCRB · RBI</p>
        </div>
      </div>
    </aside>
  )
}

function TopBar() {
  const location = useLocation()
  const [dark, setDark] = useState(globalDark)
  const [officerName, setOfficerName] = useState(localStorage.getItem('officer_name') || 'Officer Sharma')
  const [officerDept, setOfficerDept] = useState(localStorage.getItem('officer_dept') || 'Cyber Crime Cell')
  const title = PAGE_TITLES[location.pathname] || 'SafeShield AI'

  useEffect(() => {
    const handleUpdate = () => {
      setOfficerName(localStorage.getItem('officer_name') || 'Officer Sharma')
      setOfficerDept(localStorage.getItem('officer_dept') || 'Cyber Crime Cell')
    }
    window.addEventListener('settings-updated', handleUpdate)
    return () => window.removeEventListener('settings-updated', handleUpdate)
  }, [])

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(document.documentElement.classList.contains('dark'))
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  function toggleDark() {
    const next = !dark
    setDark(next)
    globalDark = next
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  return (
    <header className="fixed top-0 right-0 h-[64px] w-[calc(100%-280px)] bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between px-8 z-40">
      <div className="flex items-center gap-4">
        <h2 className="text-headline-sm font-bold text-primary">{title}</h2>
        <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full border border-green-100">
          <div className="pulse-indicator" />
          <span className="text-[11px] font-bold text-green-700 uppercase tracking-wider">Live System Active</span>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="hover:bg-surface-container-high rounded-full p-2 transition-all active:scale-90 select-none"
          >
            <span className="material-symbols-outlined text-on-surface-variant" style={{ fontVariationSettings: "'FILL' 1" }}>
              {dark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button className="hover:bg-surface-container-high rounded-full p-2 transition-all active:scale-90">
              <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
            </button>
            <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full pointer-events-none" />
          </div>
        </div>

        <div className="h-8 w-[1px] bg-outline-variant" />

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-label-md text-on-surface">{officerName}</p>
            <p className="text-label-sm text-on-surface-variant opacity-70">{officerDept}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center border-2 border-primary-container">
            <span className="material-symbols-outlined text-white text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
          </div>
        </div>
      </div>
    </header>
  )
}

function Layout() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  if (isLanding) {
    return <LandingPage />
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-[280px] flex-1 flex flex-col">
        <TopBar />
        <main className="mt-[64px] flex-1 p-8">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scam"     element={<ScamMonitor />} />
            <Route path="/currency" element={<CurrencyCheck />} />
            <Route path="/graph"    element={<FraudGraph />} />
            <Route path="/citizen"  element={<CitizenPortal />} />
            <Route path="/map"      element={<CrimeMap />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <footer className="py-4 px-8 border-t border-outline-variant flex items-center justify-between text-on-surface-variant">
          <p className="text-label-sm">© 2026 SafeShield AI · Advanced Fraud Detection Infrastructure · ET AI Hackathon</p>
          <div className="flex gap-6">
            <a className="text-label-sm hover:text-primary transition-colors" href="#">Privacy Protocols</a>
            <a className="text-label-sm hover:text-primary transition-colors" href="http://localhost:8000/docs" target="_blank" rel="noopener">API Documentation</a>
            <a className="text-label-sm hover:text-primary transition-colors" href="#">MHA Guidelines</a>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
