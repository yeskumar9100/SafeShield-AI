import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function LandingPage() {
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'))

  function toggleDark() {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  // Sync theme icon if toggle happens from outside
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(document.documentElement.classList.contains('dark'))
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  return (
    <div className="bg-background text-on-background selection:bg-primary-container selection:text-on-primary-container min-h-screen overflow-x-hidden font-sans">
      {/* Header Navigation */}
      <header className="fixed top-0 left-0 right-0 h-[64px] bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between px-8 z-50">
        <div className="flex items-center gap-4">
          <span className="text-headline-sm font-bold text-primary">SafeShield AI</span>
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant">
            <div className="w-2 h-2 rounded-full bg-green-500 pulse-indicator"></div>
            <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">Live Threat Monitoring</span>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          <a className="text-label-md text-primary font-bold hover:underline" href="#">Solutions</a>
          <a className="text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Resources</a>
          <a className="text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Safety Network</a>
          <Link to="/dashboard" className="bg-primary hover:opacity-90 text-white px-5 py-2 rounded-lg text-label-md transition-all active:scale-95">Admin Login</Link>
        </nav>
        <div className="flex items-center gap-4">
          <button className="hover:bg-surface-container-high rounded-full p-2 transition-transform active:scale-95 relative">
            <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full pointer-events-none" />
          </button>
          <span 
            className="material-symbols-outlined text-on-surface-variant hover:bg-surface-container-high rounded-full p-2 cursor-pointer transition-transform active:scale-95" 
            onClick={toggleDark}
          >
            {dark ? 'light_mode' : 'dark_mode'}
          </span>
        </div>
      </header>

      <main className="pt-[64px]">
        {/* Hero Section */}
        <section className="relative min-h-[870px] flex items-center overflow-hidden hero-gradient">
          <div className="container mx-auto px-8 relative z-10 grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container text-on-primary-container rounded-full">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                <span className="text-label-md font-bold">Gov-Trusted AI Infrastructure</span>
              </div>
              <h1 className="text-headline-lg text-[48px] lg:text-[64px] lg:leading-[72px] text-primary">
                India's Shield Against <br/>
                <span className="text-on-primary-container">Digital Fraud</span>
              </h1>
              <p className="text-body-lg text-on-surface-variant max-w-xl leading-relaxed">
                AI-powered protection for citizens and law enforcement. Stop scams, verify currency, and map fraud networks in real-time with the nation's most advanced security engine.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/citizen" className="px-8 py-4 bg-primary text-white rounded-xl text-headline-sm hover:shadow-lg transition-all flex items-center justify-center gap-3 active:scale-95">
                  Get Protected
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
                <Link to="/dashboard" className="px-8 py-4 border-2 border-outline-variant text-primary rounded-xl text-headline-sm hover:bg-surface-container-low transition-all flex items-center justify-center gap-3 active:scale-95">
                  For Authorities
                  <span className="material-symbols-outlined">shield_person</span>
                </Link>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square rounded-[48px] overflow-hidden border border-outline-variant shadow-2xl">
                <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC5iwe0RCHMrsEOkN4ylUGgyb2hQta9vF4Llp8TD7cNK29KU0o84nH8qI7f4xYaypwvtiJX3_5WTy7UAufNA0b72TWOC3gqTFwgle8yPji_fjKANPDXFp_tBmmdmU0YR4-2uNkgwF11WldhvvvYenV6_2ZYkw6qt60SLcWRWUJ6pvX8k7e202of4lJUlFbzz6znqEhRWodab6YTcRTO6QzazTUGxHvl_xox6DwyvPSVaDIyuz6gWQscVVi3OIdvR1yDiJhOfL5mz7c')" }}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent"></div>
              </div>
              {/* Floating Widget */}
              <div className="absolute -bottom-8 -left-8 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant shadow-xl max-w-xs animate-bounce" style={{ animationDuration: '4s' }}>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-on-error-container">
                    <span className="material-symbols-outlined">warning</span>
                  </div>
                  <div>
                    <p className="text-label-md text-error">Vishing Alert</p>
                    <p className="text-body-md font-bold">Suspicious Call Blocked</p>
                  </div>
                </div>
                <p className="text-body-md text-on-surface-variant">Linguistic AI identified a "KBC Lottery" scam attempt and alerted the user instantly.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="bg-surface-container py-16 border-y border-outline-variant">
          <div className="container mx-auto px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center space-y-2">
                <p className="text-headline-lg text-primary">1,247+</p>
                <p className="text-label-md text-on-surface-variant uppercase tracking-widest">Scams Blocked Today</p>
              </div>
              <div className="text-center space-y-2">
                <p className="text-headline-lg text-primary">₹4.2 Cr</p>
                <p className="text-label-md text-on-surface-variant uppercase tracking-widest">Money Protected</p>
              </div>
              <div className="text-center space-y-2">
                <p className="text-headline-lg text-primary">83+</p>
                <p className="text-label-md text-on-surface-variant uppercase tracking-widest">Fake Notes Flagged</p>
              </div>
              <div className="text-center space-y-2">
                <p className="text-headline-lg text-primary">I4C · NCRB</p>
                <p className="text-label-md text-on-surface-variant uppercase tracking-widest">Institutional Partners</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-24 container mx-auto px-8">
          <div className="mb-16 text-center max-w-2xl mx-auto space-y-4">
            <h2 className="text-headline-lg text-primary">Multi-Layered Protection</h2>
            <p className="text-body-lg text-on-surface-variant">Every interaction in the digital economy is verified by our proprietary AI models trained on regional Indian data sets.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[300px]">
            {/* Feature 1: Scam Monitor */}
            <Link to="/scam" className="md:col-span-8 bg-surface-container-low bento-card rounded-3xl p-8 border border-outline-variant flex flex-col justify-between overflow-hidden relative group cursor-pointer hover:border-primary transition-all">
              <div className="relative z-10">
                <span className="material-symbols-outlined text-primary text-4xl mb-6">security</span>
                <h3 className="text-headline-md mb-2 text-on-surface">Real-time Scam Monitor</h3>
                <p className="text-body-md text-on-surface-variant max-w-md">Linguistic AI that understands 22 Indian languages to detect vishing (voice scams) and phishing attempts before you even click.</p>
              </div>
            </Link>

            {/* Feature 2: Currency Check */}
            <Link to="/currency" className="md:col-span-4 bg-primary text-white bento-card rounded-3xl p-8 border border-primary flex flex-col justify-between cursor-pointer hover:shadow-lg transition-all active:scale-98">
              <span className="material-symbols-outlined text-4xl mb-6 text-primary-fixed">payments</span>
              <div>
                <h3 className="text-headline-sm mb-2 text-white font-bold">Instant Currency Check</h3>
                <p className="text-body-md text-primary-fixed">Snap a photo to verify currency authenticity against NCRB databases. Flags counterfeit markers in milliseconds.</p>
              </div>
            </Link>

            {/* Feature 3: Citizen Portal */}
            <Link to="/citizen" className="md:col-span-5 bg-surface-container-lowest bento-card rounded-3xl p-8 border border-outline-variant flex flex-col justify-between cursor-pointer hover:border-primary transition-all">
              <div>
                <span className="material-symbols-outlined text-on-tertiary-container text-4xl mb-6">chat</span>
                <h3 className="text-headline-sm mb-2 text-on-surface font-bold">WhatsApp Citizen Portal</h3>
                <p className="text-body-md text-on-surface-variant">Reporting fraud is as easy as a text. Integrated with the 1930 National Helpline for immediate fund freezing.</p>
              </div>
              <div className="mt-6 flex gap-2">
                <div className="bg-surface-container-high h-10 px-4 flex items-center rounded-full text-label-md text-on-surface">#ScamReported</div>
                <div className="bg-surface-container-high h-10 px-4 flex items-center rounded-full text-label-md text-on-surface">#RefundInitiated</div>
              </div>
            </Link>

            {/* Feature 4: Fraud Mapping */}
            <Link to="/graph" className="md:col-span-7 bg-surface-container-lowest bento-card rounded-3xl p-8 border border-outline-variant overflow-hidden relative cursor-pointer hover:border-primary transition-all">
              <div className="relative z-10">
                <span className="material-symbols-outlined text-primary text-4xl mb-6">account_tree</span>
                <h3 className="text-headline-md mb-2 text-on-surface">Fraud Network Mapping</h3>
                <p className="text-body-md text-on-surface-variant max-w-sm">For law enforcement: visualize connections between disparate cases to uncover jurisdictional criminal rings.</p>
              </div>
              <div className="absolute right-0 top-0 w-1/2 h-full">
                <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCTRnC88ZCkjNdfRGTSe0ByiF8BAwAkeQmGbKxAKmDsF7UQH-CtQypV504Bbyva9CWSnP9S_WvExdiQyzLM9n1XYjD8BLc147Ra1q6au84VvYC-LDpHHaPbmBuZ3NCQKvbfp48x2OHyFKGmL7eoGGIRLQrvhe9NZWzkh2ODQvSGwnpPbwvIKurn45kJ7Bdsb58X7fz5rMXHI54Ds21-4VSirTMmlix8-6D4I4i5I6H5T7r9_FH0zs_lTF544aZ0sDBDPMvBpb212WM')" }}></div>
              </div>
            </Link>
          </div>
        </section>

        {/* Institutional Trust Section */}
        <section className="py-24 bg-surface-container-lowest">
          <div className="container mx-auto px-8">
            <div className="flex flex-col items-center text-center space-y-12">
              <div className="space-y-4">
                <h2 className="text-headline-lg text-primary">Institutional Integrity</h2>
                <p className="text-body-lg text-on-surface-variant max-w-xl">Deeply integrated with India's central security and financial regulatory frameworks.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-12 items-center opacity-60 hover:opacity-100 transition-opacity">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-primary">account_balance</span>
                  </div>
                  <span className="text-label-md uppercase font-bold text-on-surface">MHA I4C</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-primary">security</span>
                  </div>
                  <span className="text-label-md uppercase font-bold text-on-surface">NCRB</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-primary">currency_rupee</span>
                  </div>
                  <span className="text-label-md uppercase font-bold text-on-surface">RBI</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-primary">fingerprint</span>
                  </div>
                  <span className="text-label-md uppercase font-bold text-on-surface">UIDAI Certified</span>
                </div>
              </div>
              <div className="mt-12 p-8 bg-surface-container-low rounded-2xl border border-outline-variant max-w-3xl">
                <div className="flex items-center gap-4 text-left">
                  <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>encrypted</span>
                  <div>
                    <h4 className="text-label-md text-primary uppercase mb-1">End-to-End Encrypted</h4>
                    <p className="text-body-md text-on-surface-variant leading-relaxed">Your data never leaves your device. Our AI models perform edge-inference to ensure absolute privacy while providing state-of-the-art protection.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary text-white py-16 border-t border-outline">
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <span className="text-headline-md font-bold text-white">SafeShield AI</span>
              <p className="text-body-md text-primary-fixed-dim max-w-sm">Building the digital defense infrastructure for a billion people. Secure your family, your business, and your future.</p>
            </div>
            <div>
              <h4 className="text-label-md uppercase text-on-primary-container mb-6">Portal</h4>
              <ul className="space-y-4 text-body-md text-primary-fixed-dim">
                <li><Link className="hover:text-white transition-colors" to="/citizen">Citizen Login</Link></li>
                <li><Link className="hover:text-white transition-colors" to="/dashboard">Officer Dashboard</Link></li>
                <li><Link className="hover:text-white transition-colors" to="/citizen">Report Fraud</Link></li>
                <li><a className="hover:text-white transition-colors" href="#">Linguistic AI Guide</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-label-md uppercase text-on-primary-container mb-6">Legal</h4>
              <ul className="space-y-4 text-body-md text-primary-fixed-dim">
                <li><a className="hover:text-white transition-colors" href="#">Privacy Policy</a></li>
                <li><a className="hover:text-white transition-colors" href="#">Security Audit</a></li>
                <li><a className="hover:text-white transition-colors" href="#">Terms of Service</a></li>
                <li><a className="hover:text-white transition-colors" href="#">Grievance Redressal</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-primary-container flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-fixed-dim" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
              <span className="text-label-sm uppercase text-primary-fixed-dim tracking-widest">Connected to MHA I4C · NCRB · RBI</span>
            </div>
            <p className="text-label-sm text-primary-fixed-dim">© 2026 SafeShield AI Platform. Government of India Project Partner.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
