import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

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

function StatCard({ icon, label, value, badge, badgeColor, to }) {
  const displayVal = typeof value === 'number' ? value : 0
  const count = useCountUp(displayVal)
  const formatted = typeof value === 'number' ? count.toLocaleString('en-IN') : value

  const content = (
    <>
      <div className="flex justify-between items-start mb-4">
        <span className="material-symbols-outlined p-2 bg-primary-container/20 text-primary rounded-lg">{icon}</span>
        <span className={`text-label-sm px-2 py-1 rounded ${badgeColor}`}>{badge}</span>
      </div>
      <p className="text-body-md text-on-surface-variant mb-1">{label}</p>
      <h3 className="text-headline-lg text-on-surface font-bold">{formatted}</h3>
    </>
  )

  if (to) {
    return (
      <Link to={to} className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant hover:border-primary transition-all duration-300 block hover:shadow-sm cursor-pointer">
        {content}
      </Link>
    )
  }

  return (
    <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant hover:border-primary transition-all duration-300 cursor-default">
      {content}
    </div>
  )
}

function AlertRow({ icon, iconBg, title, badge, badgeColor, desc, meta, actions }) {
  return (
    <div className={`p-4 border-b border-outline-variant flex items-start gap-4 ${iconBg === 'error' ? 'bg-error-container/20' : 'hover:bg-slate-50 transition-colors'}`}>
      <div className={`p-2 rounded-lg shrink-0 ${iconBg === 'error' ? 'bg-error text-on-error' : iconBg === 'amber' ? 'bg-amber-500 text-white' : 'bg-blue-500 text-white'}`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between mb-1 gap-2">
          <h5 className="text-body-lg font-bold text-on-surface">{title}</h5>
          <span className={`text-label-sm px-2 py-0.5 rounded-full border shrink-0 ${badgeColor}`}>{badge}</span>
        </div>
        <p className="text-body-md text-on-surface-variant mb-2">{desc}</p>
        <div className="flex flex-wrap gap-4 text-label-md text-on-surface-variant">
          {meta.map((m, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">{m.icon}</span>{m.text}
            </span>
          ))}
        </div>
      </div>
      {actions}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [svcStatus, setSvcStatus] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      fetch('/api/stats').then(r => r.json()).catch(() => ({
        scams_detected_today: 1247,
        money_protected_inr: 42000000,
        fraud_rings_identified: 17,
        fake_currency_caught: 83,
      })),
      fetch('/').then(r => r.json()).catch(() => null)
    ]).then(([s, svc]) => {
      setStats(s)
      setSvcStatus(svc?.services)
    })
  }, [])

  // Live counter
  useEffect(() => {
    const id = setInterval(() => {
      setStats(prev => prev ? { ...prev, scams_detected_today: prev.scams_detected_today + 1 } : prev)
    }, 7000)
    return () => clearInterval(id)
  }, [])

  const liveAlerts = [
    {
      icon: 'warning', iconBg: 'error', title: 'Digital arrest scam',
      badge: 'Critical', badgeColor: 'text-error bg-error/10 border-error/20',
      desc: 'Targeting elderly victims via VOIP impersonation of NCB officials.',
      meta: [
        { icon: 'call', text: '+91-98XX-XXXX' },
        { icon: 'location_on', text: 'Hyderabad' },
        { icon: 'monitoring', text: 'Risk 94/100' },
        { icon: 'schedule', text: '2 min ago' },
      ],
      actions: (
        <button
          onClick={() => navigate('/scam', { state: { phone: '+919876543210', transcript: `SCAMMER: Namaste, main CBI DIG Rajesh Sharma bol raha hoon. Aapka Aadhaar number ek serious money laundering case mein involved hai. Stay on the line.\n\nVICTIM: Ji? Kaunsa case?\n\nSCAMMER: Apne family ko kuch mat batao. Abhi ek secure RBI escrow account mein 2 lakh transfer karo case settle karne ke liye.` } })}
          className="bg-primary text-on-primary px-4 py-2 rounded text-label-md shrink-0 hover:opacity-90 active:scale-95 transition-all"
        >
          Intercept
        </button>
      )
    },
    {
      icon: 'info', iconBg: 'amber', title: 'UPI phishing attempt',
      badge: 'Moderate', badgeColor: 'text-amber-600 bg-amber-50 border-amber-200',
      desc: 'Fake cashback link disseminated through mass SMS campaigns.',
      meta: [
        { icon: 'public', text: 'Global node' },
        { icon: 'location_on', text: 'Mumbai' },
        { icon: 'monitoring', text: 'Risk 62/100' },
        { icon: 'schedule', text: '15 min ago' },
      ],
      actions: (
        <button
          onClick={() => navigate('/scam', { state: { phone: '+919999888877', transcript: 'URGENT: Your electricity connection will be disconnected tonight. Pay immediately at http://power-pay-bill.in' } })}
          className="bg-primary text-on-primary px-4 py-2 rounded text-label-md shrink-0 hover:opacity-90 active:scale-95 transition-all"
        >
          Intercept
        </button>
      )
    },
    {
      icon: 'account_tree', iconBg: 'blue', title: 'New wallet linked',
      badge: 'Suspicious', badgeColor: 'text-blue-600 bg-blue-50 border-blue-200',
      desc: 'Entity "BlackNode" linked to previously flagged crypto-mixer.',
      meta: [
        { icon: 'currency_bitcoin', text: 'Blockchain' },
        { icon: 'monitoring', text: 'Risk 78/100' },
        { icon: 'schedule', text: '42 min ago' },
      ],
      actions: (
        <button
          onClick={() => navigate('/graph', { state: { lookup: 'BlackNode' } })}
          className="bg-primary text-on-primary px-4 py-2 rounded text-label-md shrink-0 hover:opacity-90 active:scale-95 transition-all"
        >
          Trace
        </button>
      )
    },
  ]

  const SCAM_TYPES = [
    { label: 'Digital Arrest', pct: 42, color: 'bg-error' },
    { label: 'Investment Fraud', pct: 28, color: 'bg-amber-500' },
    { label: 'OTP Fraud', pct: 18, color: 'bg-orange-400' },
    { label: 'Romance Scam', pct: 8, color: 'bg-purple-500' },
    { label: 'Other', pct: 4, color: 'bg-blue-500' },
  ]

  return (
    <div className="max-w-[1600px] mx-auto space-y-8">
      {/* Service status pills */}
      {svcStatus && (
        <div className="flex gap-2 flex-wrap">
          {Object.entries(svcStatus).map(([key, val]) => (
            <span
              key={key}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-sm font-semibold border ${
                val === 'connected'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                {val === 'connected' ? 'check_circle' : 'warning'}
              </span>
              {key}: {val}
            </span>
          ))}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon="block" label="Scams blocked today" value={stats?.scams_detected_today || 1247} badge="+12% vs yest." badgeColor="text-emerald-600 bg-emerald-50" to="/scam" />
        <StatCard icon="account_balance_wallet" label="Money protected (₹)" value={stats?.money_protected_inr || 42000000} badge="High impact" badgeColor="text-emerald-600 bg-emerald-50" to="/graph" />
        <StatCard icon="payments" label="Fake notes caught" value={stats?.fake_currency_caught || 83} badge="Rising trend" badgeColor="text-amber-600 bg-amber-50" to="/currency" />
        <StatCard icon="hub" label="Fraud rings mapped" value={stats?.fraud_rings_identified || 17} badge="4 new nodes" badgeColor="text-blue-600 bg-blue-50" to="/graph" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Live Alert Feed */}
        <div className="col-span-12 lg:col-span-7 bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-slate-50">
            <h4 className="text-headline-sm text-on-surface">Live Alert Feed</h4>
            <Link to="/scam" className="text-label-md text-primary font-bold hover:underline">View all</Link>
          </div>
          <div className="flex flex-col">
            {liveAlerts.map((alert, i) => (
              <AlertRow key={i} {...alert} />
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          {/* Risk distribution chart */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 flex-1">
            <h4 className="text-headline-sm text-on-surface mb-4">Scam Type Breakdown</h4>
            <div className="space-y-3">
              {SCAM_TYPES.map(item => (
                <div key={item.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-label-md text-on-surface">{item.label}</span>
                    <span className="text-label-md text-on-surface-variant">{item.pct}%</span>
                  </div>
                  <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-1000`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Network preview */}
          <Link
            to="/graph"
            className="relative rounded-lg overflow-hidden h-48 border border-outline-variant group bg-[#1a146b] flex items-center justify-center cursor-pointer hover:border-primary transition-all"
          >
            <div className="text-center text-white/60 group-hover:text-white/80 transition-colors">
              <span className="material-symbols-outlined text-[64px]">hub</span>
              <p className="text-label-md mt-2 font-semibold">Live fraud network — <span className="text-primary-fixed underline">Open Graph →</span></p>
            </div>
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
              <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-label-md text-on-surface">Live network map</span>
              <span className="bg-primary text-on-primary px-3 py-1 rounded-full text-label-sm w-fit">Region: NCR</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Investigation targets table */}
      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant">
        <div className="px-6 py-4 border-b border-outline-variant bg-slate-50">
          <h4 className="text-headline-sm text-on-surface">Active Investigation Targets</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-body-md border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Entity ID</th>
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Primary Alias</th>
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Main Channel</th>
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Linked Cases</th>
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Confidence</th>
                <th className="px-6 py-3 text-label-md text-on-surface-variant">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { id: '#TR-8291', alias: 'GlobalGains_Admins', channel: 'Telegram (Encrypted)', cases: [4, 12], conf: 88 },
                { id: '#WA-4402', alias: 'Govt_Grant_Official', channel: 'WhatsApp Business', cases: [2, 45], conf: 65 },
              ].map(row => (
                <tr key={row.id} className="border-b border-outline-variant hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-primary font-bold">{row.id}</td>
                  <td className="px-6 py-4 text-on-surface">{row.alias}</td>
                  <td className="px-6 py-4 text-on-surface-variant">{row.channel}</td>
                  <td className="px-6 py-4">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">{row.cases[0]}</div>
                      <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">{row.cases[1]}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-24 bg-slate-200 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${row.conf > 75 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${row.conf}%` }} />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => navigate('/graph', { state: { lookup: row.alias } })}
                      className="text-primary hover:underline text-label-md font-semibold hover:text-primary-container active:scale-95 transition-all"
                    >
                      Deep scan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
