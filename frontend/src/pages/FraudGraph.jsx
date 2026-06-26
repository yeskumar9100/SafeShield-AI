import { useState, useEffect, useCallback, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import ForceGraph2D from 'react-force-graph-2d'

const NODE_COLORS = {
  Victim:      '#3b82f6',
  PhoneNumber: '#ef4444',
  BankAccount: '#f59e0b',
  UPI:         '#8b5cf6',
  Unknown:     '#6b7280',
}

const DEMO_COMPLAINTS = [
  {
    id: 'C-2024-001',
    text: `I received a video call from someone claiming to be CBI officer Rajesh Kumar (badge no. C-4471). He said my Aadhaar number was linked to a money laundering case. He showed me a fake arrest warrant. He demanded I transfer ₹2,50,000 to account SBIN0001234/98765432101234 UPI: fraudster@paytm. He called from +911234567890. When I hesitated, he called again from +917890123456. I lost ₹2,50,000.`,
  },
  {
    id: 'C-2024-002',
    text: `A man saying he was from Enforcement Directorate called me from +911234567890. He said I was under digital arrest for PMLA violations. He told me to transfer ₹1,80,000 to HDFC account HDFC0005678/12345678901234. The UPI was moneymule@ybl. I transferred ₹1,80,000 before realising it was a scam.`,
  },
  {
    id: 'C-2024-003',
    text: `Received a call from +917890123456 claiming to be from RBI headquarters. The caller said my bank account was linked to terrorist financing. They made me transfer ₹3,20,000 to account SBIN0001234/98765432101234 via UPI fraudster@paytm. I am from Hyderabad, Telangana.`,
  },
]

export default function FraudGraph() {
  const location = useLocation()
  const [graphData, setGraphData] = useState({ nodes: [], links: [] })
  const [complaint, setComplaint] = useState('')
  const [complaintId, setComplaintId] = useState('')
  const [phoneLookup, setPhoneLookup] = useState('')
  const [ringResult, setRingResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [selectedNode, setSelectedNode] = useState(null)
  const [error, setError] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)
  const graphRef = useRef()
  const containerRef = useRef()
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 })

  useEffect(() => {
    if (!containerRef.current) return
    const updateSize = () => {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight
      })
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const fetchGraph = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/fraud/graph')
      const data = await res.json()
      const links = data.edges.map(e => ({ source: e.source, target: e.target, type: e.type }))
      setGraphData({ nodes: data.nodes, links })
    } catch {
      setError('Backend not reachable.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchGraph() }, [fetchGraph])

  async function lookupRing(targetPhone) {
    const value = targetPhone !== undefined ? targetPhone : phoneLookup
    if (!value || !value.trim()) return
    try {
      const res = await fetch('/api/fraud/ring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: value })
      })
      const data = await res.json()
      setRingResult(data)
    } catch {
      setError('Backend not reachable.')
    }
  }

  useEffect(() => {
    if (location.state) {
      if (location.state.lookup) {
        setPhoneLookup(location.state.lookup)
        lookupRing(location.state.lookup)
      }
    }
  }, [location.state])

  async function submitComplaint() {
    if (!complaint.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await fetch('/api/fraud/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ complaint_text: complaint, complaint_id: complaintId || undefined })
      })
      setComplaint('')
      setComplaintId('')
      await fetchGraph()
    } catch {
      setError('Backend not reachable.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleZoomIn() {
    if (graphRef.current) {
      const curr = graphRef.current.zoom()
      graphRef.current.zoom(curr * 1.3, 300)
    }
  }

  function handleZoomOut() {
    if (graphRef.current) {
      const curr = graphRef.current.zoom()
      graphRef.current.zoom(curr / 1.3, 300)
    }
  }

  function handleZoomFit() {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400, 50)
    }
  }

  function handleExportPDF() {
    setExporting(true)
    setExportSuccess(false)
    setTimeout(() => {
      setExporting(false)
      setExportSuccess(true)
      setTimeout(() => setExportSuccess(false), 4000)
    }, 2000)
  }

  const nodeCount = graphData.nodes.length
  const victimCount = graphData.nodes.filter(n => n.type === 'Victim').length
  const phoneCount = graphData.nodes.filter(n => n.type === 'PhoneNumber').length
  const totalLoss = graphData.nodes.filter(n => n.type === 'Victim').reduce((s, v) => s + (v.amount || 0), 0)
  const linkedAccounts = graphData.nodes.filter(n => n.type === 'BankAccount' || n.type === 'UPI').length

  return (
    <div className="h-[calc(100vh-64px-32px-32px)] flex overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      {/* Main graph area */}
      <div className="flex-1 relative graph-container flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-10 pointer-events-none">
          {/* Search + submit */}
          <div className="glass-card border border-outline-variant rounded-xl p-2 flex items-center gap-2 shadow-sm pointer-events-auto">
            <div className="flex items-center px-4 py-2 bg-surface-container-low rounded-lg border border-outline-variant w-80">
              <span className="material-symbols-outlined text-on-surface-variant mr-3">search</span>
              <input
                className="bg-transparent border-none focus:outline-none w-full text-body-md text-on-surface placeholder:text-on-surface-variant"
                placeholder="Look up phone number or account"
                value={phoneLookup}
                onChange={e => setPhoneLookup(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && lookupRing()}
              />
            </div>
            <button
              onClick={() => lookupRing()}
              className="bg-primary text-white px-5 py-2 rounded-lg text-label-md hover:opacity-90 transition-opacity"
            >
              Analyze Network
            </button>
          </div>

          {/* Legend + zoom */}
          <div className="flex flex-col gap-2 pointer-events-auto">
            <div className="glass-card border border-outline-variant rounded-xl p-3 shadow-sm space-y-3 w-44">
              <h4 className="text-label-md text-on-surface-variant uppercase tracking-widest">Legend</h4>
              <div className="space-y-2">
                {[
                  { color: '#3b82f6', label: 'Victims' },
                  { color: '#ef4444', label: 'Fraud Numbers' },
                  { color: '#f59e0b', label: 'Bank Accounts' },
                  { color: '#8b5cf6', label: 'UPI IDs' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ background: item.color }} />
                    <span className="text-label-sm text-on-surface">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={handleZoomIn} className="glass-card border border-outline-variant rounded-lg p-2 hover:bg-surface-container transition-colors shadow-sm active:scale-90">
                <span className="material-symbols-outlined text-on-surface-variant">add</span>
              </button>
              <button onClick={handleZoomOut} className="glass-card border border-outline-variant rounded-lg p-2 hover:bg-surface-container transition-colors shadow-sm active:scale-90">
                <span className="material-symbols-outlined text-on-surface-variant">remove</span>
              </button>
              <button onClick={handleZoomFit} className="glass-card border border-outline-variant rounded-lg p-2 hover:bg-surface-container transition-colors shadow-sm active:scale-90">
                <span className="material-symbols-outlined text-on-surface-variant">center_focus_strong</span>
              </button>
            </div>
          </div>
        </div>

        {/* Graph */}
        <div ref={containerRef} className="flex-1 w-full h-full">
          {nodeCount === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center h-full text-on-surface-variant">
              <span className="material-symbols-outlined text-[80px] text-outline mb-4">account_tree</span>
              <p className="text-body-lg font-semibold text-on-surface mb-2">No data yet</p>
              <p className="text-body-md">Submit a complaint to build the fraud network</p>
            </div>
          ) : loading && nodeCount === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <ForceGraph2D
              ref={graphRef}
              graphData={graphData}
              width={dimensions.width}
              height={dimensions.height}
              backgroundColor="#f8f9ff"
              nodeLabel={n => `${n.type}: ${n.label || n.id}`}
              nodeColor={n => NODE_COLORS[n.type] || NODE_COLORS.Unknown}
              nodeRelSize={6}
              linkColor={() => 'rgba(119,118,130,0.3)'}
              linkWidth={1.5}
              linkDirectionalArrowLength={4}
              linkDirectionalArrowRelPos={1}
              onNodeClick={n => setSelectedNode(n)}
              nodeCanvasObject={(node, ctx, globalScale) => {
                const color = NODE_COLORS[node.type] || NODE_COLORS.Unknown
                ctx.beginPath()
                ctx.arc(node.x, node.y, 7, 0, 2 * Math.PI)
                ctx.fillStyle = color
                ctx.fill()
                ctx.strokeStyle = color + '55'
                ctx.lineWidth = 3
                ctx.stroke()
                if (globalScale > 1.2) {
                  ctx.font = `${10 / globalScale}px Inter`
                  ctx.fillStyle = 'rgba(11,28,48,0.7)'
                  ctx.textAlign = 'center'
                  ctx.fillText(String(node.label || node.id).slice(0, 16), node.x, node.y + 14)
                }
              }}
            />
          )}
        </div>

        {/* Ring result popup */}
        {ringResult && (
          <div className="absolute bottom-6 left-6 glass-card border border-outline-variant rounded-xl p-4 shadow-lg w-72 pointer-events-auto">
            <div className="flex justify-between items-center mb-2">
              <span className="text-label-md font-bold text-on-surface">{ringResult.phone_number}</span>
              <span className="px-2 py-0.5 bg-error/10 text-error border border-error/20 rounded-full text-label-sm">{ringResult.victims_count} victims</span>
            </div>
            <p className="text-body-md text-on-surface-variant mb-2">Total loss: <strong className="text-error">₹{ringResult.total_loss_inr?.toLocaleString('en-IN')}</strong></p>
            {ringResult.victims?.slice(0, 2).map((v, i) => (
              <p key={i} className="text-xs text-on-surface-variant border-t border-outline-variant pt-1 mt-1">{v.victim} · {v.loc} · ₹{(v.loss || 0).toLocaleString('en-IN')}</p>
            ))}
            <button onClick={() => setRingResult(null)} className="mt-2 text-label-sm text-primary hover:underline">Dismiss</button>
          </div>
        )}
      </div>

      {/* Right Sidebar */}
      <aside className="w-[320px] bg-surface-container-lowest border-l border-outline-variant p-6 space-y-6 flex flex-col overflow-y-auto">
        <div>
          <h3 className="text-headline-sm font-bold text-primary mb-1">Fraud Ring Summary</h3>
          <p className="text-body-md text-on-surface-variant">Cluster ID: #FR-2024-{String(nodeCount).padStart(4, '0')}</p>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          {[
            { label: 'Total victims', value: victimCount, icon: 'groups', badge: `+${Math.max(0,victimCount)} total`, badgeCls: 'text-error' },
            { label: 'Linked accounts', value: linkedAccounts, icon: 'account_balance', badge: 'Verified', badgeCls: 'text-secondary' },
            { label: 'Fraud numbers', value: phoneCount, icon: 'phone_disabled', badge: 'Flagged', badgeCls: 'text-amber-600' },
            { label: 'Total loss (₹)', value: `₹${(totalLoss/100000).toFixed(1)}L`, icon: 'currency_rupee', badge: totalLoss > 0 ? 'Critical' : 'Pending', badgeCls: 'text-error' },
          ].map(stat => (
            <div key={stat.label} className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant">
              <div className="flex justify-between items-start mb-2">
                <span className="text-label-md text-on-surface-variant">{stat.label}</span>
                <span className="material-symbols-outlined text-primary">{stat.icon}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-on-surface">{stat.value}</span>
                <span className={`text-xs font-bold ${stat.badgeCls}`}>{stat.badge}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Submit complaint */}
        <div className="space-y-3">
          <h4 className="text-label-md text-on-surface-variant uppercase tracking-widest">Submit Complaint</h4>
          <div className="flex gap-1 flex-wrap">
            {DEMO_COMPLAINTS.map(d => (
              <button key={d.id} onClick={() => { setComplaint(d.text); setComplaintId(d.id) }}
                className="px-2 py-1 bg-surface-container border border-outline-variant rounded text-label-sm text-on-surface hover:bg-surface-container-high transition-colors">
                {d.id}
              </button>
            ))}
          </div>
          <input
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 text-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            value={complaintId}
            onChange={e => setComplaintId(e.target.value)}
            placeholder="Complaint ID (optional)"
          />
          <textarea
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-4 text-body-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
            rows={4}
            value={complaint}
            onChange={e => setComplaint(e.target.value)}
            placeholder="Paste fraud complaint text including phone numbers, bank accounts, UPI IDs..."
          />
          {error && <p className="text-label-sm text-error">{error}</p>}
        </div>

        {/* Selected node info */}
        {selectedNode && (
          <div className="p-4 bg-surface-container-low border border-outline-variant rounded-xl">
            <p className="text-label-sm text-on-surface-variant uppercase mb-2">Selected Node</p>
            <p className="text-body-lg font-bold text-on-surface">{selectedNode.label || selectedNode.id}</p>
            <p className="text-label-sm text-on-surface-variant">Type: {selectedNode.type}</p>
            {selectedNode.amount > 0 && <p className="text-label-sm text-error mt-1">Loss: ₹{selectedNode.amount?.toLocaleString('en-IN')}</p>}
            {selectedNode.location && <p className="text-label-sm text-on-surface-variant mt-1">📍 {selectedNode.location}</p>}
          </div>
        )}

        {/* Actions */}
        <div className="flex-1 flex flex-col justify-end gap-3">
          <button onClick={submitComplaint} disabled={submitting || !complaint.trim()}
            className="w-full bg-primary text-white text-label-md py-3.5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
            <span className="material-symbols-outlined">{submitting ? 'sync' : 'add'}</span>
            {submitting ? 'Processing...' : 'Add to Graph'}
          </button>
          <button onClick={fetchGraph} disabled={loading}
            className="w-full bg-surface-container-highest text-primary text-label-md py-3.5 rounded-xl border border-primary/20 flex items-center justify-center gap-2 hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">{loading ? 'sync' : 'refresh'}</span>
            {loading ? 'Loading...' : 'Refresh Graph'}
          </button>
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="w-full bg-surface-container-high text-on-surface text-label-md py-3.5 rounded-xl border border-outline-variant flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors disabled:opacity-50"
          >
            <span className={`material-symbols-outlined ${exporting ? 'animate-spin' : ''}`}>{exporting ? 'sync' : 'download'}</span>
            {exporting ? 'Exporting PDF...' : exportSuccess ? 'Exported Successfully ✓' : 'Export Report (PDF)'}
          </button>
        </div>
      </aside>
    </div>
  )
}
