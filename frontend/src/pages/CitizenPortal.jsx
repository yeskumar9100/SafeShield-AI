import { useState, useRef, useEffect } from 'react'

const API = ''

const LANGUAGES = [
  { code: 'auto', label: '🌐 Auto-detect' },
  { code: 'en',   label: '🇬🇧 English' },
  { code: 'hi',   label: '🇮🇳 हिंदी' },
  { code: 'ta',   label: '🇮🇳 தமிழ்' },
  { code: 'bn',   label: '🇮🇳 বাংলা' },
]

const QUICK_ACTIONS = [
  { label: '📞 Is my call a scam?', msg: 'I received a call from someone claiming to be a CBI officer. Is this a scam?' },
  { label: '💸 I lost money', msg: 'I already transferred money to someone who said they were from CBI. What do I do?' },
  { label: '📋 How to report?', msg: 'How do I report a cybercrime in India?' },
  { label: '🔒 OTP fraud', msg: 'Someone called me and asked for my bank OTP for verification. Is this safe?' },
  { label: '📱 Digital arrest', msg: 'What is a digital arrest scam and how does it work?' },
]

const WELCOME_MSG = {
  role: 'bot',
  content: `🛡️ **Namaste! I'm SafeShield.**\n\nI help Indian citizens identify scams and report cybercrime.\n\n**I can help you with:**\n• Is this call/message a scam?\n• What to do if you lost money\n• How to report at cybercrime.gov.in\n• Digital arrest scam awareness\n\n🚨 **Emergency: Call 1930** (Cyber Crime Helpline)\n\nType your question or choose a quick action below.`
}

function formatMessage(text) {
  // Simple markdown-ish formatting
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br />')
}

export default function CitizenPortal() {
  const [messages, setMessages] = useState([WELCOME_MSG])
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('auto')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const messagesEndRef = useRef()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text) {
    if (!text.trim()) return
    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, language })
      })
      const data = await res.json()
      const botMsg = { role: 'bot', content: data.reply }
      setMessages(prev => [...prev, botMsg])
      setHistory(prev => [
        ...prev,
        { role: 'user', content: text },
        { role: 'model', content: data.reply }
      ])
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: '⚠️ SafeShield is temporarily unavailable.\n\n🚨 If you\'ve been scammed, call **1930** immediately.\n\nReport at: cybercrime.gov.in'
      }])
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  function clearChat() {
    setMessages([WELCOME_MSG])
    setHistory([])
  }

  return (
    <div>
      <div className="page-header">
        <h1>🌐 Citizen Fraud Shield</h1>
        <p>AI-powered fraud guidance chatbot — available in English, Hindi, Tamil & Bengali</p>
      </div>

      {/* Emergency banner */}
      <div className="emergency-bar" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 28 }}>🚨</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-red)' }}>CYBER CRIME HELPLINE</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>If you've already lost money — call immediately</div>
        </div>
        <div className="emergency-number">1930</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>
          Also report at<br />
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>cybercrime.gov.in</a>
        </div>
      </div>

      <div className="grid-2">
        {/* Chat panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Header with language select */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-card)', borderRadius: '16px 16px 0 0', border: '1px solid var(--border)', borderBottom: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 18, background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🛡️</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>SafeShield</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--accent-green)' }}>
                  <span className="status-dot" style={{ width: 5, height: 5 }} />
                  Online · Powered by Gemini 2.0
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select className="form-select" value={language} onChange={e => setLanguage(e.target.value)} style={{ padding: '6px 10px', fontSize: 12, width: 'auto' }}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
              <button className="btn btn-secondary btn-sm" onClick={clearChat}>Clear</button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderTop: 'none', borderBottom: 'none', minHeight: 380 }}>
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.role === 'user' ? 'user' : 'bot'}`}>
                <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
              </div>
            ))}
            {loading && (
              <div className="chat-bubble bot" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '14px 18px' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--text-muted)', animation: `blink 1.2s ${i * 0.2}s infinite` }} />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick actions */}
          <div className="quick-actions" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderTop: '1px solid var(--border)', borderBottom: 'none' }}>
            {QUICK_ACTIONS.map(qa => (
              <button key={qa.label} className="quick-btn" onClick={() => sendMessage(qa.msg)}>
                {qa.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="chat-input-row" style={{ borderRadius: '0 0 16px 16px', border: '1px solid var(--border)', borderTop: '1px solid var(--border)' }}>
            <input
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type your question… (English, हिंदी, தமிழ், বাংলা)"
              disabled={loading}
            />
            <button className="btn btn-primary" onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>

        {/* Right info panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>⚠️ Common Scams to Watch</div>
            {[
              { icon: '👮', title: 'Digital Arrest Scam', desc: 'Fake CBI/ED/Customs officers "arrest" you via video call and demand money.', risk: 'CRITICAL' },
              { icon: '💹', title: 'Investment Fraud', desc: 'Promises of guaranteed 40%+ returns via fake trading apps.', risk: 'HIGH' },
              { icon: '🔢', title: 'OTP Fraud', desc: 'Caller asks for bank OTP claiming to be from bank/RBI.', risk: 'HIGH' },
              { icon: '❤️', title: 'Romance Scam', desc: 'Fake relationships leading to "emergency" money requests.', risk: 'MEDIUM' },
              { icon: '🎁', title: 'Lottery Fraud', desc: 'You\'ve "won" a prize — pay processing fee to claim.', risk: 'MEDIUM' },
            ].map(s => (
              <div key={s.title} style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'flex-start', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{s.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{s.title}</span>
                    <span className={`tag tag-${s.risk === 'CRITICAL' ? 'red' : s.risk === 'HIGH' ? 'orange' : 'yellow'}`} style={{ fontSize: 10 }}>{s.risk}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.05))', borderColor: 'rgba(16,185,129,0.25)' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 14 }}>✅ What Real Govt Agencies NEVER Do</div>
            {[
              'Arrest you over a phone/video call',
              'Ask for money to "clear" your name',
              'Tell you to keep the call secret from family',
              'Ask for OTPs, ATM PINs, or passwords',
              'Demand transfer to "escrow" accounts',
              'Show warrants via WhatsApp or video',
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: 1 }}>✗</span>
                <span style={{ color: 'var(--text-secondary)' }}>{item}</span>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>📞 Important Numbers</div>
            {[
              { label: 'Cyber Crime Helpline', number: '1930', color: 'red' },
              { label: 'Police (Emergency)', number: '100', color: 'blue' },
              { label: 'Women Helpline', number: '1091', color: 'purple' },
              { label: 'RBI Ombudsman', number: '14448', color: 'green' },
            ].map(n => (
              <div key={n.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.label}</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: `var(--accent-${n.color})`, fontSize: 15 }}>{n.number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
