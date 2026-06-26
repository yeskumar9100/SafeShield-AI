import { useState, useEffect } from 'react'

export default function Settings() {
  const [name, setName] = useState(localStorage.getItem('officer_name') || 'Officer Sharma')
  const [dept, setDept] = useState(localStorage.getItem('officer_dept') || 'Cyber Crime Cell')
  const [threshold, setThreshold] = useState(parseInt(localStorage.getItem('alert_threshold') || '75'))
  
  // Database checkboxes
  const [i4c, setI4c] = useState(localStorage.getItem('db_i4c') !== 'false')
  const [ncrb, setNcrb] = useState(localStorage.getItem('db_ncrb') !== 'false')
  const [rbi, setRbi] = useState(localStorage.getItem('db_rbi') !== 'false')
  const [uidai, setUidai] = useState(localStorage.getItem('db_uidai') !== 'false')

  // API credentials
  const [twilioSid, setTwilioSid] = useState(localStorage.getItem('twilio_sid') || '')
  const [twilioToken, setTwilioToken] = useState(localStorage.getItem('twilio_token') || '')

  const [toastMessage, setToastMessage] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingSystem, setSavingSystem] = useState(false)

  function showToast(msg) {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  function handleSaveProfile(e) {
    e.preventDefault()
    setSavingProfile(true)
    setTimeout(() => {
      localStorage.setItem('officer_name', name)
      localStorage.setItem('officer_dept', dept)
      
      // Dispatch event to sync TopBar
      window.dispatchEvent(new Event('settings-updated'))
      
      setSavingProfile(false)
      showToast("Profile settings saved successfully!")
    }, 800)
  }

  function handleSaveSystem(e) {
    e.preventDefault()
    setSavingSystem(true)
    setTimeout(() => {
      localStorage.setItem('alert_threshold', threshold.toString())
      localStorage.setItem('db_i4c', i4c.toString())
      localStorage.setItem('db_ncrb', ncrb.toString())
      localStorage.setItem('db_rbi', rbi.toString())
      localStorage.setItem('db_uidai', uidai.toString())
      localStorage.setItem('twilio_sid', twilioSid)
      localStorage.setItem('twilio_token', twilioToken)

      setSavingSystem(false)
      showToast("System configurations updated successfully!")
    }, 1000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 border-b border-outline-variant pb-4 mb-6">
        <span className="material-symbols-outlined text-primary text-4xl">settings</span>
        <div>
          <h3 className="text-headline-sm text-on-surface">Platform Settings</h3>
          <p className="text-on-surface-variant text-body-md">Configure administrative profile parameters and live system thresholds.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Profile Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between shadow-sm">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h4 className="text-headline-sm text-primary flex items-center gap-2 border-b border-outline-variant pb-2">
              <span className="material-symbols-outlined">person</span>
              Officer Profile
            </h4>
            <p className="text-body-md text-on-surface-variant mb-4">
              Update the current investigator profile shown across header widgets.
            </p>

            <div>
              <label className="text-label-md text-on-surface-variant mb-1 block">Officer Name</label>
              <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">badge</span>
                <input
                  className="bg-transparent flex-1 text-body-md focus:outline-none text-on-surface placeholder:text-on-surface-variant"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Officer Name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-label-md text-on-surface-variant mb-1 block">Cell / Department</label>
              <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">work</span>
                <input
                  className="bg-transparent flex-1 text-body-md focus:outline-none text-on-surface placeholder:text-on-surface-variant"
                  value={dept}
                  onChange={e => setDept(e.target.value)}
                  placeholder="Department Name"
                  required
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <span className={`material-symbols-outlined ${savingProfile ? 'animate-spin' : ''}`}>
                  {savingProfile ? 'sync' : 'save'}
                </span>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Threat Systems */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between shadow-sm">
          <form onSubmit={handleSaveSystem} className="space-y-4">
            <h4 className="text-headline-sm text-primary flex items-center gap-2 border-b border-outline-variant pb-2">
              <span className="material-symbols-outlined">security</span>
              Threat & Integration
            </h4>
            <p className="text-body-md text-on-surface-variant mb-4">
              Configure risk alert thresholds and secure institutional database channels.
            </p>

            {/* Threshold Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-label-md text-on-surface-variant">Alert Threshold Score</label>
                <span className="text-label-md text-error font-bold">{threshold} / 100</span>
              </div>
              <input
                type="range"
                min="30"
                max="95"
                value={threshold}
                onChange={e => setThreshold(parseInt(e.target.value))}
                className="w-full h-2 bg-surface-container rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs text-on-surface-variant mt-1">Interceptions will be recommended for scores exceeding this value.</p>
            </div>

            {/* Database Integrations */}
            <div>
              <label className="text-label-md text-on-surface-variant mb-2 block">Institutional Integrations</label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'i4c', label: 'MHA I4C', state: i4c, set: setI4c },
                  { id: 'ncrb', label: 'NCRB database', state: ncrb, set: setNcrb },
                  { id: 'rbi', label: 'RBI Escrow Node', state: rbi, set: setRbi },
                  { id: 'uidai', label: 'UIDAI biometric', state: uidai, set: setUidai },
                ].map(db => (
                  <label key={db.id} className="flex items-center gap-2 px-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors text-body-md text-on-surface-variant select-none">
                    <input
                      type="checkbox"
                      checked={db.state}
                      onChange={e => db.set(e.target.checked)}
                      className="accent-primary cursor-pointer w-4 h-4"
                    />
                    {db.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Twilio Hook credentials */}
            <div className="pt-2">
              <label className="text-label-md text-on-surface-variant mb-1 block">WhatsApp Alert Webhook (Twilio SID)</label>
              <input
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 text-body-md text-on-surface focus:outline-none placeholder:text-on-surface-variant/40"
                type="password"
                value={twilioSid}
                onChange={e => setTwilioSid(e.target.value)}
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSystem}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <span className={`material-symbols-outlined ${savingSystem ? 'animate-spin' : ''}`}>
                  {savingSystem ? 'sync' : 'database'}
                </span>
                {savingSystem ? 'Updating Database Nodes...' : 'Save System Config'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Backend Environment Banner */}
      <div className="bg-primary-container/20 border border-outline-variant rounded-xl p-5 flex items-start gap-4">
        <div className="p-2.5 bg-primary-container text-primary rounded-lg">
          <span className="material-symbols-outlined text-[24px]">terminal</span>
        </div>
        <div className="space-y-1">
          <h5 className="text-label-md text-primary font-bold uppercase">LLM Agent Backend Configuration</h5>
          <p className="text-body-md text-on-surface-variant leading-relaxed">
            The core linguistic engine uses the Gemini API. Ensure that <code>GOOGLE_GEMINI_API_KEY</code> is correctly set inside the backend environment configurations (<code>backend/.env</code>) to prevent fallback to simulator mock modes.
          </p>
        </div>
      </div>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1a1c1c] text-[#e2e2e2] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-pulse border border-[#c8c5d3]/20 max-w-sm">
          <span className="material-symbols-outlined text-primary text-2xl">check_circle</span>
          <span className="text-body-md font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
