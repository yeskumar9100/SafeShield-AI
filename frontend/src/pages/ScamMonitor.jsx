import { useState } from 'react'
import RiskScoreMeter from '../components/RiskScoreMeter'

const API = ''

const DEMO_TRANSCRIPT = `SCAMMER: Namaste, main CBI DIG Rajesh Sharma bol raha hoon. Aapka Aadhaar number ek serious money laundering case mein involved hai.

VICTIM: Ji? Kaunsa case? Mujhe kuch nahi pata.

SCAMMER: Aapke account se 47 lakh rupaye PMLA violation mein found hue hain. Aapke naam pe non-bailable warrant issue hua hai. Aapko abhi digital arrest kiya ja raha hai.

VICTIM: Kya? Main kuch galat nahi kiya...

SCAMMER: Agar aap phone kaatenge toh aapko immediately giraftaar kar liya jayega. Apne family ko kuch mat batao. Ye case classified hai. Abhi ek secure RBI escrow account mein 2 lakh transfer karo case settle karne ke liye.

VICTIM: Escrow account? Kaise?

SCAMMER: Main aapko UPI ID deta hoon. Ye transfer karo aur 2 ghante mein aapka naam case se hata diya jayega. Time waste mat karo.`

const SIGNALS_META = {
  spoofed_number:   { label: 'Spoofed Number',    icon: '📱' },
  voip_routing:     { label: 'VoIP Routing',       icon: '🌐' },
  authority_claim:  { label: 'Authority Claim',    icon: '🏛️' },
  threat_language:  { label: 'Threat Language',    icon: '⚠️' },
  isolation_demand: { label: 'Isolation Demand',   icon: '🔇' },
  payment_demand:   { label: 'Payment Demand',     icon: '💸' },
}

function signalColor(score) {
  if (score >= 80) return 'var(--accent-red)'
  if (score >= 60) return 'var(--accent-orange)'
  if (score >= 40) return 'var(--accent-yellow)'
  return 'var(--accent-green)'
}

export default function ScamMonitor({ onAlert }) {
  const [transcript, setTranscript] = useState(DEMO_TRANSCRIPT)
  const [phone, setPhone] = useState('+919876543210')
  const [isVoIP, setIsVoIP] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function analyse() {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch(`${API}/api/scam/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          phone_number: phone,
          metadata: { is_voip: isVoIP, call_duration_seconds: 180 }
        })
      })
      const data = await res.json()
      setResult(data)
      if (data.overall_score >= 75) {
        onAlert?.(`🚨 HIGH RISK SCAM DETECTED — Score: ${data.overall_score}/100 | Type: ${data.scam_type?.replace(/_/g, ' ').toUpperCase()} | Action: ${data.recommended_action}`)
      }
    } catch (e) {
      setError('Backend not reachable. Start with: uvicorn main:app --reload --port 8000')
    } finally {
      setLoading(false)
    }
  }

  const score = result?.overall_score ?? null

  return (
    <div>
      <div className="page-header">
        <h1>📞 Scam Monitor</h1>
        <p>Paste a call transcript to analyse for digital arrest, OTP, and investment scam patterns</p>
      </div>

      <div className="grid-2">
        {/* Left: Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)' }}>Call Details</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setTranscript(DEMO_TRANSCRIPT)}>
                Load Demo Transcript
              </button>
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91XXXXXXXXXX" />
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Call Transcript</label>
              <textarea
                className="form-textarea"
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
                placeholder="Paste the call transcript here..."
                style={{ minHeight: 200 }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <input type="checkbox" id="voip" checked={isVoIP} onChange={e => setIsVoIP(e.target.checked)}
                style={{ accentColor: 'var(--accent-blue)', width: 16, height: 16 }} />
              <label htmlFor="voip" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                VoIP / International routing detected
              </label>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} onClick={analyse} disabled={loading || !transcript.trim()}>
              {loading ? '⏳ Analysing with Gemini...' : '🔍 Analyse Transcript'}
            </button>
            {error && <div className="mock-notice" style={{ marginTop: 12, color: 'var(--accent-red)', borderColor: 'rgba(239,68,68,0.3)' }}>⚠️ {error}</div>}
          </div>

          {/* Key phrases */}
          {result?.key_phrases?.length > 0 && (
            <div className="card">
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>🔑 Key Scam Phrases Detected</div>
              <div>{result.key_phrases.map(p => <span key={p} className="phrase-chip">{p}</span>)}</div>
            </div>
          )}

          {/* Summary */}
          {result?.summary && (
            <div className="card" style={{ background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.2)' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 8 }}>💡 AI Analysis Summary</div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.summary}</p>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ textAlign: 'center', minHeight: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {loading ? (
              <div>
                <div className="spinner" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Gemini is analysing the transcript…</p>
              </div>
            ) : score !== null ? (
              <RiskScoreMeter score={score} />
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                Risk score will appear here
              </div>
            )}
          </div>

          {/* Signal breakdown */}
          {result?.signals && (
            <div className="card">
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>📡 Signal Breakdown</div>
              {Object.entries(result.signals).map(([key, val]) => (
                <div key={key} className="signal-bar">
                  <span className="signal-name">
                    {SIGNALS_META[key]?.icon} {SIGNALS_META[key]?.label || key}
                  </span>
                  <div className="signal-track">
                    <div className="signal-fill" style={{ width: `${val}%`, background: signalColor(val) }} />
                  </div>
                  <span className="signal-score" style={{ color: signalColor(val) }}>{val}</span>
                </div>
              ))}
            </div>
          )}

          {/* Action + type */}
          {result && (
            <div className="card">
              <div className="grid-2" style={{ gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Scam Type</div>
                  <span className="tag tag-orange" style={{ fontSize: 12 }}>{result.scam_type?.replace(/_/g, ' ').toUpperCase()}</span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Confidence</div>
                  <span className={`tag tag-${result.confidence === 'high' ? 'red' : result.confidence === 'medium' ? 'yellow' : 'blue'}`} style={{ fontSize: 12 }}>{result.confidence?.toUpperCase()}</span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Recommended Action</div>
                  <span className={`tag tag-${result.recommended_action === 'alert_victim' || result.recommended_action === 'block_call' ? 'red' : 'yellow'}`} style={{ fontSize: 12 }}>
                    {result.recommended_action?.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>WhatsApp Alert</div>
                  <span className={`tag tag-${result.alert_sent ? 'green' : 'blue'}`} style={{ fontSize: 12 }}>
                    {result.alert_sent ? '✓ SENT' : result.mock_mode ? 'MOCK MODE' : 'NOT TRIGGERED'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {result?.mock_mode && (
            <div className="mock-notice">
              ⚡ Running in mock mode — add GOOGLE_GEMINI_API_KEY to backend/.env for real analysis
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
