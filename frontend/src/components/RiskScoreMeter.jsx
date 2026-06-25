import { useEffect, useRef } from 'react'

function riskLevel(score) {
  if (score >= 85) return { label: 'CRITICAL', color: 'var(--risk-critical)', bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)' }
  if (score >= 70) return { label: 'HIGH RISK', color: 'var(--risk-high)', bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.4)' }
  if (score >= 50) return { label: 'MEDIUM',   color: 'var(--risk-medium)', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)' }
  if (score >= 25) return { label: 'LOW RISK', color: 'var(--risk-low)', bg: 'rgba(132,204,22,0.15)', border: 'rgba(132,204,22,0.3)' }
  return              { label: 'SAFE',     color: 'var(--risk-safe)', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)' }
}

export default function RiskScoreMeter({ score }) {
  const canvasRef = useRef()
  const risk = riskLevel(score)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H * 0.82
    const R = W * 0.4

    const startAngle = Math.PI        // 180°
    const endAngle   = 2 * Math.PI   // 360°
    const progress   = (score / 100) * Math.PI

    ctx.clearRect(0, 0, W, H)

    // Background arc
    ctx.beginPath()
    ctx.arc(cx, cy, R, startAngle, endAngle)
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.stroke()

    // Colored arc
    const grad = ctx.createLinearGradient(cx - R, cy, cx + R, cy)
    grad.addColorStop(0,   '#10b981')
    grad.addColorStop(0.4, '#f59e0b')
    grad.addColorStop(0.7, '#f97316')
    grad.addColorStop(1,   '#ef4444')

    ctx.beginPath()
    ctx.arc(cx, cy, R, startAngle, startAngle + progress)
    ctx.strokeStyle = grad
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.stroke()

    // Tick marks
    for (let i = 0; i <= 10; i++) {
      const angle = Math.PI + (i / 10) * Math.PI
      const x1 = cx + (R - 22) * Math.cos(angle)
      const y1 = cy + (R - 22) * Math.sin(angle)
      const x2 = cx + (R - 30) * Math.cos(angle)
      const y2 = cy + (R - 30) * Math.sin(angle)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    // Needle
    const needleAngle = Math.PI + progress
    const nx = cx + (R - 10) * Math.cos(needleAngle)
    const ny = cy + (R - 10) * Math.sin(needleAngle)
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(nx, ny)
    ctx.strokeStyle = risk.color
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.stroke()

    // Center dot
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, 2 * Math.PI)
    ctx.fillStyle = risk.color
    ctx.fill()

  }, [score])

  return (
    <div className="risk-meter-wrap">
      <canvas ref={canvasRef} width={280} height={160} style={{ display: 'block' }} />
      <div className="risk-score-number" style={{ color: risk.color, marginTop: -20 }}>
        {score}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'JetBrains Mono, monospace' }}>OUT OF 100</div>
      <div className="risk-label-badge" style={{ background: risk.bg, color: risk.color, border: `1px solid ${risk.border}` }}>
        {risk.label}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
        {score >= 75 ? '🚨 WhatsApp alert triggered' : score >= 50 ? '⚠️ Monitor this call' : '✓ Low fraud risk'}
      </div>
    </div>
  )
}
