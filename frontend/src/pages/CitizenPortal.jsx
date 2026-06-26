import { useState, useRef, useEffect } from 'react'

const LANGUAGES = [
  { code: 'auto', label: 'Auto-detect' },
  { code: 'en',   label: 'English' },
  { code: 'hi',   label: 'हिंदी' },
  { code: 'ta',   label: 'தமிழ்' },
  { code: 'bn',   label: 'বাংলা' },
]

const QUICK_ACTIONS = [
  { label: 'Is my call a scam?', msg: 'I received a call from someone claiming to be a CBI officer. Is this a scam?' },
  { label: 'I lost money', msg: 'I already transferred money to someone who said they were from CBI. What do I do?' },
  { label: 'How to report?', msg: 'How do I report a cybercrime in India?' },
  { label: 'OTP fraud', msg: 'Someone called me and asked for my bank OTP for verification. Is this safe?' },
  { label: 'Digital arrest', msg: 'What is a digital arrest scam and how does it work?' },
]

const WELCOME_MSG = {
  role: 'bot',
  content: 'Namaste! I am your **SafeShield AI Assistant**. I am here to help you identify potential scams and financial threats.\n\nDid you receive a suspicious call, message, or link? Tell me what happened, and I will analyze it for you instantly.\n\n🚨 **Emergency: Call 1930** (Cyber Crime Helpline)',
  time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
}

function formatMessage(text) {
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
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    setMessages(prev => [...prev, { role: 'user', content: text, time }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, language })
      })
      const data = await res.json()
      const botTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      setMessages(prev => [...prev, { role: 'bot', content: data.reply, time: botTime }])
      setHistory(prev => [...prev, { role: 'user', content: text }, { role: 'model', content: data.reply }])
    } catch {
      const botTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      setMessages(prev => [...prev, {
        role: 'bot',
        content: '⚠️ SafeShield is temporarily unavailable.\n\n🚨 If you\'ve been scammed, call **1930** immediately.\n\nReport at: cybercrime.gov.in',
        time: botTime,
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

  return (
    <div className="h-[calc(100vh-64px-32px-32px)] flex flex-col bg-background overflow-hidden rounded-xl border border-outline-variant">
      {/* Chat area */}
      <section className="flex-1 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto chat-container p-6 space-y-6">
          {/* Date stamp */}
          <div className="flex justify-center">
            <span className="bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full text-label-sm">
              Today, {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse max-w-[75%] ml-auto' : 'max-w-[75%]'}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border-2 border-white ${msg.role === 'user' ? 'bg-surface-container-highest' : 'bg-primary'}`}>
                <span
                  className={`material-symbols-outlined text-[20px] ${msg.role === 'user' ? 'text-primary' : 'text-white'}`}
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {msg.role === 'user' ? 'person' : 'smart_toy'}
                </span>
              </div>

              {/* Message bubble */}
              <div className={`space-y-1 ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                <div
                  className={`p-4 rounded-2xl shadow-sm text-body-md leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-white border border-outline-variant text-on-surface rounded-tl-none'
                  }`}
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                />
                <span className={`text-label-sm text-on-surface-variant/60 ${msg.role === 'user' ? 'flex items-center gap-1' : 'ml-1'}`}>
                  {msg.time}
                  {msg.role === 'user' && (
                    <span className="material-symbols-outlined text-[14px] text-blue-500" style={{ fontVariationSettings: "'FILL' 1" }}>done_all</span>
                  )}
                </span>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex gap-3 max-w-[75%]">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-white text-[16px]">smart_toy</span>
              </div>
              <div className="bg-white border border-outline-variant px-4 py-3 rounded-2xl rounded-tl-none flex gap-1 items-center shadow-sm">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-on-surface-variant rounded-full"
                    style={{ animation: `bounce-dot 1s ${i * 0.2}s infinite` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick actions */}
        <div className="px-6 py-3 bg-surface-container-low border-t border-outline-variant flex gap-2 flex-wrap">
          {QUICK_ACTIONS.map(qa => (
            <button
              key={qa.label}
              onClick={() => sendMessage(qa.msg)}
              className="px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-full text-label-sm text-on-surface hover:bg-surface-container hover:border-primary hover:text-primary transition-colors"
            >
              {qa.label}
            </button>
          ))}
        </div>

        {/* Input area */}
        <div className="p-4 md:p-6 bg-surface-container-lowest border-t border-outline-variant">
          <div className="flex items-end gap-3 max-w-4xl mx-auto">
            {/* Language selector */}
            <div className="hidden sm:flex items-center bg-surface-container-low rounded-full border border-outline-variant px-3 py-2 gap-2 shrink-0">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">language</span>
              <select
                className="bg-transparent border-none text-label-md focus:ring-0 cursor-pointer text-on-surface"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>

            {/* Text input */}
            <div className="flex-1 bg-surface-container-low rounded-2xl border border-outline-variant p-2 flex items-center gap-2 focus-within:border-primary transition-colors">
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">attachment</span>
              </button>
              <textarea
                className="flex-1 bg-transparent border-none focus:ring-0 py-2 text-body-md resize-none max-h-32 text-on-surface placeholder:text-on-surface-variant focus:outline-none"
                placeholder="Describe the suspicious incident…"
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">mic</span>
              </button>
            </div>

            {/* Send button */}
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center shadow-md hover:scale-95 transition-transform active:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            </button>

            {/* Emergency button */}
            <a
              href="tel:1930"
              className="flex items-center gap-2 bg-error text-white px-4 py-3 rounded-full text-label-md shadow-sm hover:scale-95 transition-transform shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>call</span>
              1930
            </a>
          </div>
          <p className="text-center text-label-sm text-on-surface-variant mt-3 opacity-60">
            Your data is secure and used only for threat analysis.
          </p>
        </div>
      </section>
    </div>
  )
}
