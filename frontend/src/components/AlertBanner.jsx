import { useEffect, useState } from 'react'

export default function AlertBanner({ message, onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 400)
    }, 8000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="alert-banner" style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.4s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--accent-red)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ animation: 'pulse-badge 1s infinite', display: 'inline-block' }}>🚨</span>
            SCAM ALERT
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{message}</div>
          <div style={{ marginTop: 10, fontSize: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>Cyber Crime Helpline: </span>
            <strong style={{ color: 'var(--accent-red)', fontSize: 14 }}>1930</strong>
          </div>
        </div>
        <button
          onClick={() => { setVisible(false); setTimeout(onClose, 400) }}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, lineHeight: 1, flexShrink: 0 }}
        >
          ✕
        </button>
      </div>
      {/* Progress bar */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(239,68,68,0.2)', borderRadius: '0 0 16px 16px', overflow: 'hidden' }}>
        <div style={{
          height: '100%', background: 'var(--accent-red)', borderRadius: 'inherit',
          animation: 'shrink-bar 8s linear forwards',
        }} />
      </div>
      <style>{`
        @keyframes shrink-bar { from { width: 100%; } to { width: 0%; } }
      `}</style>
    </div>
  )
}
