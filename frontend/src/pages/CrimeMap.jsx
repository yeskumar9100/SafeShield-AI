import { useState, useRef, useEffect } from 'react'

const INCIDENTS = [
  { dot: 'bg-error',     title: 'UPI Phishing – Node #829',  desc: 'Aggregated reports from Dwarka Sector 12. Multiple victims reporting "Gift Card" SMS scam.',  time: 'Today, 14:22' },
  { dot: 'bg-amber-500', title: 'Identity Theft – Node #441', desc: 'KYC verification fraud detected targeting senior citizens in South Delhi.',                   time: 'Today, 13:05' },
  { dot: 'bg-primary',   title: 'OTP Bypass – Node #102',    desc: 'Localized technical vulnerability in banking portal reported by 12 users.',                    time: 'Today, 11:40' },
  { dot: 'bg-emerald-500', title: 'Social Eng. – Node #667', desc: 'Romance scam cluster detected via Meta Ads targeting Noida and Greater Noida.',               time: 'Today, 09:18' },
  { dot: 'bg-error',     title: 'Digital Arrest – Node #314', desc: 'Two victims reporting fake CBI officers demanding ₹4.5 lakh via IMPS transfer.',             time: 'Yesterday, 23:50' },
]

const CRIME_CLUSTERS = [
  { x: '35%', y: '28%', color: 'bg-error',     size: 'w-14 h-14', opacity: 'opacity-40', type: 'Financial Fraud' },
  { x: '55%', y: '42%', color: 'bg-amber-500', size: 'w-10 h-10', opacity: 'opacity-30', type: 'Phishing' },
  { x: '25%', y: '55%', color: 'bg-primary',   size: 'w-12 h-12', opacity: 'opacity-35', type: 'Identity Scam' },
  { x: '65%', y: '25%', color: 'bg-error',     size: 'w-16 h-16', opacity: 'opacity-45', type: 'Financial Fraud' },
  { x: '70%', y: '60%', color: 'bg-emerald-500', size: 'w-8 h-8', opacity: 'opacity-25', type: 'Social Eng.' },
  { x: '42%', y: '65%', color: 'bg-amber-500', size: 'w-11 h-11', opacity: 'opacity-35', type: 'Phishing' },
  { x: '20%', y: '35%', color: 'bg-primary',   size: 'w-9 h-9',  opacity: 'opacity-30', type: 'Identity Scam' },
]

const CITY_LABELS = [
  { x: '36%', y: '22%', label: 'New Delhi' },
  { x: '56%', y: '37%', label: 'Gurugram' },
  { x: '66%', y: '20%', label: 'Noida' },
  { x: '26%', y: '50%', label: 'Faridabad' },
  { x: '20%', y: '30%', label: 'Ghaziabad' },
]

export default function CrimeMap() {
  const [dateRange, setDateRange] = useState('Last 24 Hours')
  const [scamType, setScamType] = useState('All Scam Types')
  const [geoSearch, setGeoSearch] = useState('')
  const [zoom, setZoom] = useState(1)
  const [selectedIncident, setSelectedIncident] = useState(INCIDENTS[0])
  const [showFloating, setShowFloating] = useState(true)
  const [toastMessage, setToastMessage] = useState(null)
  const [updatingMap, setUpdatingMap] = useState(false)

  function handleZoomIn() { setZoom(z => Math.min(z + 0.15, 2)) }
  function handleZoomOut() { setZoom(z => Math.max(z - 0.15, 0.6)) }

  function showToast(msg) {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  function handleExportData() {
    showToast("Exporting crime incident database (CSV)...")
    setTimeout(() => {
      showToast("Incidents exported successfully to downloads folder.")
    }, 1500)
  }

  function handleUpdateMap() {
    setUpdatingMap(true)
    showToast("Fetching live NCR crime database...")
    setTimeout(() => {
      setUpdatingMap(false)
      showToast("Crime map updated successfully.")
    }, 2000)
  }

  function handleDispatchUnit() {
    if (selectedIncident) {
      showToast(`Emergency unit dispatched to: ${selectedIncident.title.split('–')[0]?.trim() || selectedIncident.title}`)
    } else {
      showToast("Emergency unit dispatched.")
    }
  }

  return (
    <div className="h-[calc(100vh-64px-32px-32px)] flex flex-col overflow-hidden -m-8">
      {/* Filters Bar */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-6 py-3 flex flex-wrap items-center gap-4 shrink-0">
        {/* Date Range */}
        <div className="flex items-center gap-3 border-r border-outline-variant pr-4">
          <span className="material-symbols-outlined text-on-surface-variant">calendar_today</span>
          <div className="flex flex-col">
            <span className="text-label-sm text-on-surface-variant">Date Range</span>
            <select
              className="bg-transparent text-body-md border-none p-0 focus:ring-0 cursor-pointer text-on-surface font-semibold"
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
            >
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Custom Range</option>
            </select>
          </div>
        </div>

        {/* Scam Type */}
        <div className="flex items-center gap-3 border-r border-outline-variant pr-4">
          <span className="material-symbols-outlined text-on-surface-variant">category</span>
          <div className="flex flex-col">
            <span className="text-label-sm text-on-surface-variant">Scam Type</span>
            <select
              className="bg-transparent text-body-md border-none p-0 focus:ring-0 cursor-pointer text-on-surface font-semibold"
              value={scamType}
              onChange={e => setScamType(e.target.value)}
            >
              <option>All Scam Types</option>
              <option>Financial Fraud</option>
              <option>Phishing Attacks</option>
              <option>Identity Theft</option>
              <option>Social Engineering</option>
            </select>
          </div>
        </div>

        {/* Geo Search */}
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-on-surface-variant">location_on</span>
          <div className="flex flex-col">
            <span className="text-label-sm text-on-surface-variant">Geographic Focus</span>
            <input
              className="bg-transparent text-body-md border-none p-0 focus:ring-0 w-48 text-on-surface font-semibold outline-none placeholder:text-on-surface-variant placeholder:font-normal"
              placeholder="Search city or pincode..."
              value={geoSearch}
              onChange={e => setGeoSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="ml-auto flex gap-2">
          <button
            onClick={handleExportData}
            className="bg-surface-container hover:bg-surface-container-high text-on-surface-variant px-4 py-2 rounded-lg text-label-md flex items-center gap-2 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">file_download</span>Export Data
          </button>
          <button
            onClick={handleUpdateMap}
            disabled={updatingMap}
            className="bg-primary hover:opacity-90 text-white px-4 py-2 rounded-lg text-label-md flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-sm ${updatingMap ? 'animate-spin' : ''}`}>{updatingMap ? 'sync' : 'refresh'}</span>
            {updatingMap ? 'Updating...' : 'Update Map'}
          </button>
        </div>
      </div>

      {/* Map + Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map Area */}
        <div className="flex-1 relative bg-[#e8edf5] overflow-hidden">
          {/* Map background — OSM-style SVG grid */}
          <div className="absolute inset-0 overflow-hidden" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center', transition: 'transform 0.3s ease' }}>
            {/* Road grid simulation */}
            <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#1a146b" strokeWidth="0.5"/>
                </pattern>
                <pattern id="major" width="180" height="180" patternUnits="userSpaceOnUse">
                  <path d="M 180 0 L 0 0 0 180" fill="none" stroke="#1a146b" strokeWidth="2"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)"/>
              <rect width="100%" height="100%" fill="url(#major)"/>
              {/* Major diagonal road */}
              <line x1="0" y1="70%" x2="100%" y2="20%" stroke="#1a146b" strokeWidth="3" opacity="0.5"/>
              <line x1="15%" y1="0" x2="85%" y2="100%" stroke="#1a146b" strokeWidth="2" opacity="0.4"/>
              <line x1="0" y1="45%" x2="100%" y2="55%" stroke="#1a146b" strokeWidth="4" opacity="0.4"/>
              <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#1a146b" strokeWidth="3" opacity="0.4"/>
            </svg>

            {/* Crime cluster heat circles */}
            {CRIME_CLUSTERS.map((c, i) => (
              <div
                key={i}
                className={`absolute rounded-full ${c.color} ${c.opacity} ${c.size} blur-xl`}
                style={{ left: c.x, top: c.y, transform: 'translate(-50%, -50%)' }}
              />
            ))}

            {/* Pin markers */}
            {CRIME_CLUSTERS.map((c, i) => (
              <button
                key={`pin-${i}`}
                onClick={() => setSelectedIncident(INCIDENTS[i % INCIDENTS.length])}
                className="absolute group"
                style={{ left: c.x, top: c.y, transform: 'translate(-50%, -50%)' }}
                title={c.type}
              >
                <div className={`w-4 h-4 rounded-full ${c.color.replace('bg-', 'bg-')} border-2 border-white shadow-lg group-hover:scale-150 transition-transform`} />
              </button>
            ))}

            {/* City labels */}
            {CITY_LABELS.map((city, i) => (
              <div
                key={i}
                className="absolute bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded text-label-sm font-bold text-on-surface pointer-events-none shadow-sm"
                style={{ left: city.x, top: city.y }}
              >
                {city.label}
              </div>
            ))}
          </div>

          {/* Zoom controls */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1 bg-white/90 backdrop-blur-md rounded-lg border border-outline-variant shadow-sm overflow-hidden">
            <button onClick={handleZoomIn} className="p-2.5 hover:bg-surface-container transition-colors active:scale-90">
              <span className="material-symbols-outlined">add</span>
            </button>
            <div className="h-[1px] bg-outline-variant" />
            <button onClick={handleZoomOut} className="p-2.5 hover:bg-surface-container transition-colors active:scale-90">
              <span className="material-symbols-outlined">remove</span>
            </button>
          </div>
          <button className="absolute top-24 left-4 z-10 bg-white/90 backdrop-blur-md p-2.5 rounded-lg border border-outline-variant shadow-sm hover:bg-surface-container transition-colors active:scale-90">
            <span className="material-symbols-outlined">my_location</span>
          </button>

          {/* Legend */}
          <div className="absolute top-4 right-4 z-10 bg-white/95 backdrop-blur-md border border-outline-variant rounded-xl p-4 shadow-lg w-52">
            <h3 className="text-label-md text-primary mb-3 uppercase tracking-wide">Cluster Legend</h3>
            <div className="space-y-2.5">
              {[
                { color: 'bg-error',       label: 'Financial Fraud' },
                { color: 'bg-amber-500',   label: 'Phishing Attempts' },
                { color: 'bg-primary',     label: 'Identity Scams' },
                { color: 'bg-emerald-500', label: 'Social Eng.' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${item.color} shrink-0`} />
                  <span className="text-body-md text-on-surface-variant">{item.label}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-outline-variant">
                <div className="flex items-center justify-between text-[10px] text-on-surface-variant uppercase font-bold mb-1">
                  <span>Density</span>
                  <span>High</span>
                </div>
                <div className="h-2 w-full bg-gradient-to-r from-surface-container via-amber-300 to-error rounded-full" />
              </div>
            </div>
          </div>

          {/* Floating alert card */}
          {showFloating && selectedIncident && (
            <div className="absolute bottom-6 left-6 z-10 w-72 bg-white/95 backdrop-blur-lg border border-outline-variant rounded-xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-error" />
                  <h4 className="text-label-md text-on-surface font-bold">High Intensity Node</h4>
                </div>
                <button onClick={() => setShowFloating(false)} className="text-on-surface-variant hover:text-on-surface">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              <p className="text-body-md text-on-surface-variant mb-4 line-clamp-2">{selectedIncident.desc}</p>
              <div className="flex gap-2">
                  <button
                    onClick={handleDispatchUnit}
                    className="flex-1 py-2 bg-primary text-white rounded-lg text-label-md hover:opacity-90 transition-opacity active:scale-95"
                  >
                    Dispatch Unit
                  </button>
                <button className="px-3 bg-surface-container rounded-lg border border-outline-variant hover:bg-surface-container-high transition-colors">
                  <span className="material-symbols-outlined text-sm">more_horiz</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="w-[300px] border-l border-outline-variant bg-surface-container-lowest flex flex-col overflow-hidden">
          {/* Region Snapshot */}
          <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
            <h3 className="text-label-md text-on-surface-variant uppercase mb-4 tracking-wider">Region Snapshot</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="text-body-md text-on-surface">Active Complaints</span>
                  <span className="text-headline-sm text-primary font-bold">1,284</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[75%] rounded-full" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-error/5 rounded-lg border border-error/20">
                  <span className="text-label-sm text-on-surface-variant">Risk Level</span>
                  <p className="text-label-md text-error mt-1 font-bold">Elevated</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <span className="text-label-sm text-on-surface-variant">Neutralized</span>
                  <p className="text-label-md text-emerald-600 mt-1 font-bold">42 Nodes</p>
                </div>
              </div>
            </div>
          </div>

          {/* Live Incidents Feed */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-outline-variant flex items-center justify-between shrink-0">
              <h3 className="text-label-md text-on-surface-variant uppercase tracking-wider">Live Incidents</h3>
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>sensors</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {INCIDENTS.map((item, i) => (
                <button
                  key={i}
                  onClick={() => { setSelectedIncident(item); setShowFloating(true) }}
                  className="w-full text-left p-4 border-b border-outline-variant hover:bg-surface-container-low transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1.5 w-2 h-2 rounded-full ${item.dot} shrink-0`} />
                    <div className="space-y-1 min-w-0">
                      <p className="text-label-md text-on-surface">{item.title}</p>
                      <p className="text-body-md text-on-surface-variant line-clamp-2">{item.desc}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-label-sm text-outline">{item.time}</span>
                        <span className="material-symbols-outlined text-primary text-sm opacity-0 group-hover:opacity-100 transition-opacity">chevron_right</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1a1c1c] text-[#e2e2e2] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-pulse border border-[#c8c5d3]/20 max-w-sm">
          <span className="material-symbols-outlined text-primary text-2xl">info</span>
          <span className="text-body-md font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
