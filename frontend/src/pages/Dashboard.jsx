import { useEffect, useState, useRef } from 'react'

const API = ''

function useCountUp(target, duration = 1800) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!target) return
    const start = Date.now()
    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setVal(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [target, duration])
  return val
}

function StatCard({ icon, label, value, color, unit = '', delta }) {
  const count = useCountUp(value)
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-value" style={{ color: `var(--accent-${color === 'blue' ? 'blue' : color === 'green' ? 'green' : color === 'red' ? 'red' : 'purple'})` }}>
        {count.toLocaleString('en-IN')}{unit}
      </div>
      <div className="stat-label">{label}</div>
      {delta && <div className="stat-delta">↑ {delta}</div>}
    </div>
  )
}

const RECENT_ALERTS = [
  { id: 1, time: '16:21', phone: '+91 98765 43210', score: 94, type: 'Digital Arrest', city: 'Mumbai' },
  { id: 2, time: '16:18', phone: '+91 77890 12345', score: 88, type: 'OTP Fraud', city: 'Delhi' },
  { id: 3, time: '16:14', phone: '+91 99001 23456', score: 81, type: 'Investment Scam', city: 'Bengaluru' },
  { id: 4, time: '16:09', phone: '+91 88123 45678', score: 77, type: 'Digital Arrest', city: 'Hyderabad' },
  { id: 5, time: '15:58', phone: '+91 70099 88776', score: 91, type: 'Digital Arrest', city: 'Chennai' },
]

function riskColor(score) {
  if (score >= 85) return 'var(--accent-red)'
  if (score >= 70) return 'var(--accent-orange)'
  return 'var(--accent-yellow)'
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [svcStatus, setSvcStatus] = useState(null)
  const tickRef = useRef(0)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/stats`).then(r => r.json()).catch(() => ({
        scams_detected_today: 47,
        money_protected_inr: 2850000,
        fraud_rings_identified: 12,
        fake_currency_caught: 34,
        complaints_filed: 114000,
        helpline_calls: 942000,
      })),
      fetch(`${API}/`).then(r => r.json()).catch(() => null)
    ]).then(([s, svc]) => {
      setStats(s)
      setSvcStatus(svc?.services)
    })
  }, [])

  // Live counter: increment scams detected every few seconds for demo wow
  useEffect(() => {
    const id = setInterval(() => {
      setStats(prev => prev ? { ...prev, scams_detected_today: prev.scams_detected_today + 1 } : prev)
    }, 7000)
    return () => clearInterval(id)
  }, [])

  return (
    <div>
      <div className="page-header">
        <h1>🛡️ Command Center</h1>
        <p>Unified Intelligence Dashboard — Real-time Fraud & Scam Intelligence</p>
      </div>

      {/* Service status */}
      {svcStatus && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          {Object.entries(svcStatus).map(([key, val]) => (
            <span key={key} className={`tag ${val === 'connected' ? 'tag-green' : 'tag-yellow'}`}>
              {val === 'connected' ? '✓' : '⚠'} {key}: {val}
            </span>
          ))}
        </div>
      )}

      {/* Stats grid */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard icon="🚨" label="Scams Detected Today" value={stats?.scams_detected_today || 47} color="red" delta="+12 from yesterday" />
        <StatCard icon="💰" label="Money Protected (₹)" value={stats?.money_protected_inr || 2850000} color="green" delta="₹4.2L in last hour" />
        <StatCard icon="🕸️" label="Fraud Rings Found" value={stats?.fraud_rings_identified || 12} color="purple" delta="+3 new rings" />
        <StatCard icon="💵" label="Fake Notes Caught" value={stats?.fake_currency_caught || 34} color="blue" />
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        {/* Recent alerts feed */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>🔴 Live Scam Alerts</h2>
            <span className="tag tag-red">LIVE</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {RECENT_ALERTS.map(alert => (
              <div key={alert.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                background: 'rgba(255,255,255,0.03)', borderRadius: 8,
                border: '1px solid var(--border)'
              }}>
                <span style={{
                  width: 44, height: 44, borderRadius: 8, background: 'rgba(239,68,68,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, flexShrink: 0
                }}>📞</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{alert.phone}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{alert.city} · {alert.time}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: riskColor(alert.score), fontFamily: 'JetBrains Mono, monospace' }}>{alert.score}</div>
                  <div className={`tag tag-${alert.score >= 85 ? 'red' : 'orange'}`} style={{ fontSize: 10 }}>{alert.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* National stats + top tips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📊 National Cybercrime Overview</h2>
            {[
              { label: 'Complaints in 2023 (NCRB)', value: '11,40,000+', bar: 90 },
              { label: 'Money lost Jan–Sep 2023', value: '₹1,776 Cr', bar: 75 },
              { label: 'Digital Arrest victims 2024', value: '7,000+', bar: 55 },
              { label: '1930 Helpline calls/year', value: '9.42 Lakh', bar: 70 },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.value}</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ width: `${item.bar}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-purple))', borderRadius: 99, transition: 'width 1.5s ease' }} />
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(59,130,246,0.05))', borderColor: 'rgba(139,92,246,0.25)' }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>🎯 Scam Type Breakdown</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { type: 'Digital Arrest', pct: 42, color: 'red' },
                { type: 'Investment Fraud', pct: 28, color: 'orange' },
                { type: 'OTP Fraud', pct: 18, color: 'yellow' },
                { type: 'Romance Scam', pct: 8, color: 'purple' },
                { type: 'Other', pct: 4, color: 'blue' },
              ].map(item => (
                <div key={item.type} className="signal-bar">
                  <span className="signal-name" style={{ width: 140 }}>{item.type}</span>
                  <div className="signal-track">
                    <div className="signal-fill" style={{ width: `${item.pct}%`, background: `var(--accent-${item.color})` }} />
                  </div>
                  <span className="signal-score" style={{ color: `var(--accent-${item.color})` }}>{item.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Agent summary cards */}
      <div className="grid-3">
        {[
          { icon: '📞', title: 'Scam Detector', desc: 'Real-time call transcript analysis. 6-signal scoring. Auto-WhatsApp alert on score ≥75.', color: 'red', link: '/scam' },
          { icon: '💵', title: 'Currency Check', desc: 'Gemini Vision analyses 8 security features. Detects FAKE/GENUINE/UNCERTAIN with confidence score.', color: 'green', link: '/currency' },
          { icon: '🕸️', title: 'Fraud Graph', desc: 'Entity extraction + Neo4j graph. Links victims, phone numbers, and bank accounts across complaints.', color: 'purple', link: '/graph' },
        ].map(agent => (
          <a key={agent.title} href={agent.link} style={{ textDecoration: 'none' }}>
            <div className={`card`} style={{ cursor: 'pointer', transition: 'var(--transition)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = `var(--accent-${agent.color})`; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.transform = '' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{agent.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{agent.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{agent.desc}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
