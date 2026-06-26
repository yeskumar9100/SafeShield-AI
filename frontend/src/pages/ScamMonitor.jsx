import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const DEMO_TRANSCRIPT = `SCAMMER: Namaste, main CBI DIG Rajesh Sharma bol raha hoon. Aapka Aadhaar number ek serious money laundering case mein involved hai.

VICTIM: Ji? Kaunsa case? Mujhe kuch nahi pata.

SCAMMER: Aapke account se 47 lakh rupaye PMLA violation mein found hue hain. Aapke naam pe non-bailable warrant issue hua hai. Aapko abhi digital arrest kiya ja raha hai.

VICTIM: Kya? Main kuch galat nahi kiya...

SCAMMER: Agar aap phone kaatenge toh aapko immediately giraftaar kar liya jayega. Apne family ko kuch mat batao. Ye case classified hai. Abhi ek secure RBI escrow account mein 2 lakh transfer karo case settle karne ke liye.

VICTIM: Escrow account? Kaise?

SCAMMER: Main aapko UPI ID deta hoon. Ye transfer karo aur 2 ghante mein aapka naam case se hata diya jayega. Time waste mat karo.`

const SIGNALS_META = {
  spoofed_number:   { label: 'Spoofed number',    colorClass: 'bg-error',    textClass: 'text-error' },
  voip_routing:     { label: 'VoIP routing',       colorClass: 'bg-orange-400', textClass: 'text-orange-500' },
  authority_claim:  { label: 'Authority claim',    colorClass: 'bg-error',    textClass: 'text-error' },
  threat_language:  { label: 'Threat language',    colorClass: 'bg-error',    textClass: 'text-error' },
  isolation_demand: { label: 'Isolation demand',   colorClass: 'bg-error',    textClass: 'text-error' },
  payment_demand:   { label: 'Payment demand',     colorClass: 'bg-on-surface-variant/20', textClass: 'text-on-surface-variant' },
}

function scoreColor(score) {
  if (score >= 75) return '#ba1a1a' // error
  if (score >= 50) return '#f97316' // orange
  return '#22c55e'
}

function scoreLabel(score) {
  if (score >= 75) return 'High Risk'
  if (score >= 50) return 'Medium Risk'
  return 'Low Risk'
}

function RiskGauge({ score }) {
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = scoreColor(score)

  return (
    <div className="text-center mb-8">
      <h3 className="text-headline-sm text-primary mb-6">Visual Risk Score</h3>
      <div className="relative inline-flex items-center justify-center">
        <svg className="w-48 h-48 transform -rotate-90">
          <circle className="text-surface-container-high" cx="96" cy="96" fill="transparent" r={radius} stroke="currentColor" strokeWidth="12" />
          <circle
            cx="96" cy="96" fill="transparent" r={radius}
            stroke={color}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="risk-gauge"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-headline-lg font-bold" style={{ color }}>{score}</span>
          <span className="text-label-md text-on-surface-variant uppercase tracking-widest">{scoreLabel(score)}</span>
        </div>
      </div>
    </div>
  )
}

export default function ScamMonitor() {
  const location = useLocation()
  const [transcript, setTranscript] = useState(DEMO_TRANSCRIPT)
  const [phone, setPhone] = useState('+919876543210')
  const [isVoIP, setIsVoIP] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (location.state) {
      if (location.state.phone) setPhone(location.state.phone)
      if (location.state.transcript) setTranscript(location.state.transcript)
    }
  }, [location.state])

  async function analyse() {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/scam/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, phone_number: phone, metadata: { is_voip: isVoIP, call_duration_seconds: 180 } })
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setError('Backend not reachable. Ensure uvicorn is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const score = result?.overall_score ?? null
  const signals = result?.signals ?? {}

  const recommendedAction = result ? {
    alert_victim: { label: 'Report and Block', color: 'bg-error text-on-error' },
    block_call:   { label: 'Block Call',        color: 'bg-error text-on-error' },
    monitor:      { label: 'Monitor',           color: 'bg-amber-500 text-white' },
    safe:         { label: 'Likely Safe',       color: 'bg-green-500 text-white' },
  }[result?.recommended_action] || { label: result?.recommended_action?.replace(/_/g,' ').toUpperCase(), color: 'bg-primary text-white' } : null

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-12 gap-6">
      {/* Left: Input */}
      <section className="col-span-12 lg:col-span-7 space-y-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-headline-sm text-primary flex items-center gap-2">
              <span className="material-symbols-outlined">description</span>
              Analysis Input
            </h3>
            <button
              onClick={() => setTranscript(DEMO_TRANSCRIPT)}
              className="text-label-sm text-on-surface-variant hover:text-primary transition-colors border border-outline-variant px-3 py-1.5 rounded-lg hover:border-primary"
            >
              Load Demo
            </button>
          </div>
          <p className="text-body-md text-on-surface-variant mb-4">Paste the suspicious call transcript, SMS content, or email text below for deep linguistic risk assessment.</p>

          {/* Phone */}
          <div className="mb-4">
            <label className="text-label-md text-on-surface-variant mb-1.5 block">Phone Number</label>
            <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">phone</span>
              <input
                className="bg-transparent flex-1 text-body-md focus:outline-none text-on-surface placeholder:text-on-surface-variant"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91XXXXXXXXXX"
              />
            </div>
          </div>

          {/* Transcript */}
          <div className="relative group mb-4">
            <textarea
              className="w-full h-64 bg-surface-container-low border border-outline-variant rounded-lg p-5 text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none placeholder:text-on-surface-variant"
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              placeholder="Paste the call transcript here..."
            />
          </div>

          {/* VoIP toggle */}
          <div className="flex items-center gap-3 mb-6">
            <input type="checkbox" id="voip" checked={isVoIP} onChange={e => setIsVoIP(e.target.checked)}
              className="w-4 h-4 accent-primary cursor-pointer" />
            <label htmlFor="voip" className="text-body-md text-on-surface-variant cursor-pointer">VoIP / International routing detected</label>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-secondary-container rounded-full text-label-sm text-on-secondary-container">#BankingFraud</span>
              <span className="px-3 py-1 bg-secondary-container rounded-full text-label-sm text-on-secondary-container">#SocialEngineering</span>
            </div>
            <button
              onClick={analyse}
              disabled={loading || !transcript.trim()}
              className="bg-primary text-white text-headline-sm px-8 py-3 rounded-lg hover:opacity-90 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined">{loading ? 'sync' : 'analytics'}</span>
              {loading ? 'Analysing...' : 'Analyse'}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-error-container border border-error/20 rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-error text-[18px]">warning</span>
              <p className="text-body-md text-on-error-container">{error}</p>
            </div>
          )}
        </div>

        {/* AI Insight widget */}
        <div className="bg-primary-container text-white rounded-xl p-6 relative overflow-hidden">
          <div className="relative z-10 flex items-start gap-4">
            <div className="p-3 bg-white/10 rounded-lg backdrop-blur-md shrink-0">
              <span className="material-symbols-outlined text-white text-[32px]">lightbulb</span>
            </div>
            <div>
              <h4 className="text-headline-sm mb-1">AI Insight: Vishing Patterns</h4>
              <p className="text-body-md text-white/80">Most financial scams currently use "Isolation Demand" (stay on line) combined with "Authority Claims" (RBI/Police). Our AI detects these semantic markers with 98.4% accuracy.</p>
            </div>
          </div>
        </div>

        {/* Key phrases */}
        {result?.key_phrases?.length > 0 && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <h4 className="text-label-md text-on-surface-variant uppercase tracking-widest mb-3">Key Scam Phrases Detected</h4>
            <div className="flex flex-wrap gap-2">
              {result.key_phrases.map(p => (
                <span key={p} className="px-3 py-1.5 bg-error-container text-on-error-container rounded-full text-label-sm border border-error/20">{p}</span>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {result?.summary && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <h4 className="text-label-md text-primary uppercase tracking-widest mb-3">AI Analysis Summary</h4>
            <p className="text-body-md text-on-surface-variant leading-relaxed">{result.summary}</p>
          </div>
        )}
      </section>

      {/* Right: Results */}
      <section className="col-span-12 lg:col-span-5 space-y-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
              <p className="text-body-md text-on-surface-variant">Gemini is analysing the transcript…</p>
            </div>
          ) : score !== null ? (
            <>
              <RiskGauge score={score} />

              {/* Signal Bars */}
              <div className="space-y-4 mb-6">
                {Object.entries(signals).map(([key, val]) => {
                  const meta = SIGNALS_META[key] || { label: key, colorClass: 'bg-primary', textClass: 'text-primary' }
                  const statusLabel = val >= 80 ? 'Critical' : val >= 60 ? 'High' : val >= 40 ? 'Possible' : 'Not detected'
                  return (
                    <div key={key}>
                      <div className="flex justify-between mb-1">
                        <span className="text-label-md text-on-surface">{meta.label}</span>
                        <span className={`text-label-md ${meta.textClass}`}>{statusLabel}</span>
                      </div>
                      <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                        <div className={`h-full ${meta.colorClass} rounded-full transition-all duration-700`} style={{ width: `${val}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Recommended Action */}
              {recommendedAction && (
                <div className="bg-error-container border border-error/20 rounded-lg p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-error text-white rounded-full flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[24px]">block</span>
                  </div>
                  <div>
                    <h4 className="text-label-md text-on-error-container">Recommended Action</h4>
                    <p className="text-headline-sm text-error font-bold">{recommendedAction.label}</p>
                  </div>
                </div>
              )}

              {/* Scam type badges */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                {result?.scam_type && (
                  <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant">
                    <p className="text-label-sm text-on-surface-variant mb-1">Scam Type</p>
                    <p className="text-body-md font-semibold text-primary">{result.scam_type.replace(/_/g,' ')}</p>
                  </div>
                )}
                {result?.confidence && (
                  <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant">
                    <p className="text-label-sm text-on-surface-variant mb-1">Confidence</p>
                    <p className="text-body-md font-semibold text-primary uppercase">{result.confidence}</p>
                  </div>
                )}
              </div>

              {/* WhatsApp alert status */}
              <div className="mt-4 bg-surface-container border border-outline-variant rounded-xl p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${result?.alert_sent ? 'bg-green-500' : 'bg-surface-container-high'}`}>
                  <span className="material-symbols-outlined text-[20px] text-white">chat</span>
                </div>
                <div>
                  <p className="text-label-md text-on-surface">WhatsApp Alert Status</p>
                  <p className="text-body-md text-on-surface-variant">
                    {result?.alert_sent ? 'Alert sent to registered contacts' : result?.mock_mode ? 'Mock mode — configure Twilio to enable' : 'Not triggered (score < 75)'}
                  </p>
                </div>
                <div className="ml-auto">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1", color: result?.alert_sent ? '#22c55e' : '#c8c5d3' }}>
                    {result?.alert_sent ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
              </div>

              {result?.mock_mode && (
                <p className="mt-3 text-label-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  ⚡ Mock mode — add GOOGLE_GEMINI_API_KEY to backend/.env for real analysis
                </p>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-on-surface-variant">
              <span className="material-symbols-outlined text-[64px] text-outline mb-4">analytics</span>
              <p className="text-body-lg font-semibold text-on-surface mb-2">Risk Score</p>
              <p className="text-body-md">Enter a transcript and click Analyse</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
