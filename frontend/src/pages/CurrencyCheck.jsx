import { useState, useRef } from 'react'

const API = ''

function CheckRow({ name, value }) {
  const display = value === true ? { text: '✓ Pass', cls: 'check-pass' }
    : value === false ? { text: '✗ Fail', cls: 'check-fail' }
    : { text: '— N/A', cls: 'check-na' }
  return (
    <div className="check-row">
      <span className="check-name">{name.replace(/_/g, ' ')}</span>
      <span className={display.cls}>{display.text}</span>
    </div>
  )
}

function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100)
  const color = pct >= 80 ? 'var(--accent-green)' : pct >= 50 ? 'var(--accent-yellow)' : 'var(--accent-orange)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
        <span style={{ color: 'var(--text-secondary)' }}>Confidence</span>
        <span style={{ fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: 8, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 99, transition: 'width 1s ease' }} />
      </div>
    </div>
  )
}

export default function CurrencyCheck() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef()

  async function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setError(null)
    setResult(null)

    // Show preview
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target.result)
    reader.readAsDataURL(file)

    setLoading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`${API}/api/currency/check`, { method: 'POST', body: form })
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError('Backend not reachable. Start with: uvicorn main:app --reload --port 8000')
    } finally {
      setLoading(false)
    }
  }

  const verdictCls = result?.verdict === 'GENUINE' ? 'verdict-genuine'
    : result?.verdict === 'FAKE' ? 'verdict-fake'
    : result?.verdict === 'UNCERTAIN' ? 'verdict-uncertain' : ''

  const verdictTextCls = result?.verdict === 'GENUINE' ? 'verdict-text-genuine'
    : result?.verdict === 'FAKE' ? 'verdict-text-fake'
    : 'verdict-text-uncertain'

  const verdictEmoji = result?.verdict === 'GENUINE' ? '✅' : result?.verdict === 'FAKE' ? '❌' : '⚠️'

  return (
    <div>
      <div className="page-header">
        <h1>💵 Currency Authenticity Check</h1>
        <p>Take a photo of any Indian currency note — Gemini Vision checks 8 RBI security features</p>
      </div>

      <div className="grid-2">
        {/* Left: upload */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>Upload Currency Note</div>

            {/* Drop zone */}
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${preview ? 'var(--accent-green)' : 'var(--border-strong)'}`,
                borderRadius: 12,
                padding: '32px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: preview ? 'rgba(16,185,129,0.04)' : 'rgba(255,255,255,0.02)',
                marginBottom: 16,
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = preview ? 'var(--accent-green)' : 'var(--border-strong)'}
            >
              {preview ? (
                <img src={preview} alt="Currency note preview" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8, objectFit: 'contain' }} />
              ) : (
                <div>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📷</div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Click to upload or take photo</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Supports JPEG, PNG, WebP · On mobile: opens camera</div>
                </div>
              )}
            </div>

            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" style={{ display: 'none' }} onChange={handleFile} />

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => fileRef.current?.click()} disabled={loading}>
                {loading ? '⏳ Scanning...' : '📷 Take Photo'}
              </button>
              <button className="btn btn-secondary" onClick={() => fileRef.current?.click()} disabled={loading}>
                📁 Upload File
              </button>
            </div>

            {error && <div className="mock-notice" style={{ marginTop: 12, color: 'var(--accent-red)', borderColor: 'rgba(239,68,68,0.3)' }}>⚠️ {error}</div>}
          </div>

          {/* Security features guide */}
          <div className="card">
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>🔍 What We Check</div>
            {[
              { icon: '🧵', name: 'Security Thread', desc: 'Windowed demetallised thread shifting colours' },
              { icon: '💧', name: 'Watermark', desc: 'Gandhi portrait visible against light' },
              { icon: '👁️', name: 'See-Through Register', desc: 'Denomination numeral on front/back align' },
              { icon: '🔬', name: 'Microprint', desc: 'Tiny "RBI" readable under magnification' },
              { icon: '🔢', name: 'Serial Number', desc: 'Format and font match RBI standards' },
              { icon: '🎨', name: 'Colour-Shift Ink', desc: 'Numeral changes colour at different angles' },
              { icon: '✋', name: 'Intaglio Printing', desc: 'Raised print felt by touch on portrait' },
              { icon: '🔦', name: 'Latent Image', desc: 'Denomination visible at 45° angle' },
            ].map(f => (
              <div key={f.name} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{f.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{f.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading && (
            <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
              <div className="spinner" style={{ margin: '0 auto 20px' }} />
              <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 16 }}>Scanning currency note…</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Gemini Vision is analysing 8 security features</div>
            </div>
          )}

          {result && !loading && (
            <>
              {/* Main verdict */}
              <div className={`card ${verdictCls}`} style={{ textAlign: 'center', padding: '32px 24px' }}>
                <div style={{ fontSize: 56, marginBottom: 8 }}>{verdictEmoji}</div>
                <div className={`${verdictTextCls}`} style={{ fontSize: 42, fontWeight: 900, letterSpacing: -2, fontFamily: 'JetBrains Mono, monospace' }}>
                  {result.verdict}
                </div>
                <div style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 6 }}>
                  ₹{result.denomination} Note · {result.recommendation}
                </div>
                <div style={{ marginTop: 16, maxWidth: 280, margin: '16px auto 0' }}>
                  <ConfidenceBar value={result.confidence} />
                </div>
              </div>

              {/* Security checks */}
              <div className="card">
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Security Feature Results</div>
                {Object.entries(result.checks).map(([k, v]) => (
                  <CheckRow key={k} name={k} value={v} />
                ))}
              </div>

              {/* Suspicious features */}
              {result.suspicious_features?.length > 0 && (
                <div className="card" style={{ background: 'rgba(239,68,68,0.06)', borderColor: 'rgba(239,68,68,0.25)' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-red)', marginBottom: 10 }}>⚠️ Suspicious Features Detected</div>
                  <ul style={{ paddingLeft: 16 }}>
                    {result.suspicious_features.map((f, i) => (
                      <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, lineHeight: 1.5 }}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.notes && (
                <div className="card" style={{ background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 8 }}>💡 Analysis Notes</div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.notes}</p>
                </div>
              )}

              {result.mock_mode && (
                <div className="mock-notice">
                  ⚡ Running in mock mode — add GOOGLE_GEMINI_API_KEY to backend/.env for real analysis
                </div>
              )}
            </>
          )}

          {!result && !loading && (
            <div className="card" style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>💵</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Upload a note to check its authenticity</div>
              <div style={{ fontSize: 13 }}>Works on ₹10, ₹20, ₹50, ₹100, ₹200, ₹500</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
