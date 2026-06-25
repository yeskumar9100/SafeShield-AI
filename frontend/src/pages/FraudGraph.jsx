import { useState, useEffect, useCallback, useRef } from 'react'
import ForceGraph2D from 'react-force-graph-2d'

const API = ''

const NODE_COLORS = {
  Victim:      '#3b82f6',
  PhoneNumber: '#ef4444',
  BankAccount: '#f97316',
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
    text: `A man saying he was from Enforcement Directorate called me from +911234567890. He said I was under digital arrest for PMLA violations. He told me to transfer ₹1,80,000 to HDFC account HDFC0005678/12345678901234. The UPI was moneymule@ybl. My phone number is +919876543210. I live in Pune, Maharashtra. I transferred ₹1,80,000 before realising it was a scam.`,
  },
  {
    id: 'C-2024-003',
    text: `Received a call from +917890123456 claiming to be from RBI headquarters. The caller said my bank account was linked to terrorist financing. They made me transfer ₹3,20,000 to account SBIN0001234/98765432101234 via UPI fraudster@paytm to "clear" my name. I am from Hyderabad, Telangana.`,
  },
]

export default function FraudGraph() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] })
  const [complaint, setComplaint] = useState('')
  const [complaintId, setComplaintId] = useState('')
  const [phoneLookup, setPhoneLookup] = useState('')
  const [ringResult, setRingResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [selectedNode, setSelectedNode] = useState(null)
  const [error, setError] = useState(null)
  const graphRef = useRef()

  const fetchGraph = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/fraud/graph`)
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

  async function submitComplaint() {
    if (!complaint.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await fetch(`${API}/api/fraud/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ complaint_text: complaint, complaint_id: complaintId || undefined })
      })
      setComplaint('')
      setComplaintId('')
      await fetchGraph()
    } catch (e) {
      setError('Backend not reachable.')
    } finally {
      setSubmitting(false)
    }
  }

  async function loadDemo(demo) {
    setComplaint(demo.text)
    setComplaintId(demo.id)
  }

  async function lookupRing() {
    if (!phoneLookup.trim()) return
    try {
      const res = await fetch(`${API}/api/fraud/ring`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneLookup })
      })
      const data = await res.json()
      setRingResult(data)
    } catch {
      setError('Backend not reachable.')
    }
  }

  const nodeCount = graphData.nodes.length
  const victimCount = graphData.nodes.filter(n => n.type === 'Victim').length
  const totalLoss = graphData.nodes.filter(n => n.type === 'Victim').reduce((s, v) => s + (v.amount || 0), 0)

  return (
    <div>
      <div className="page-header">
        <h1>🕸️ Fraud Network Graph</h1>
        <p>Submit complaints to extract entities and visualise fraud rings — linked by shared phone numbers and bank accounts</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Stats */}
        {[
          { label: 'Total Nodes', value: nodeCount, color: 'blue' },
          { label: 'Victims', value: victimCount, color: 'red' },
          { label: 'Phone Numbers', value: graphData.nodes.filter(n => n.type === 'PhoneNumber').length, color: 'orange' },
          { label: 'Total Loss (₹)', value: totalLoss.toLocaleString('en-IN'), color: 'purple' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`} style={{ padding: '14px 18px' }}>
            <div className="stat-value" style={{ fontSize: 22 }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Left panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Submit complaint */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Submit Complaint</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {DEMO_COMPLAINTS.map(d => (
                  <button key={d.id} className="btn btn-secondary btn-sm" onClick={() => loadDemo(d)}>
                    {d.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">Complaint ID (optional)</label>
              <input className="form-input" value={complaintId} onChange={e => setComplaintId(e.target.value)} placeholder="e.g. C-2024-001" />
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Complaint Text</label>
              <textarea className="form-textarea" value={complaint} onChange={e => setComplaint(e.target.value)}
                placeholder="Paste the fraud complaint. Include phone numbers, bank accounts, UPI IDs, and how the scam happened..."
                style={{ minHeight: 160 }} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={submitComplaint} disabled={submitting || !complaint.trim()}>
              {submitting ? '⏳ Processing with Gemini…' : '➕ Add to Graph'}
            </button>
            {error && <div className="mock-notice" style={{ marginTop: 10, color: 'var(--accent-red)', borderColor: 'rgba(239,68,68,0.3)' }}>⚠️ {error}</div>}
          </div>

          {/* Phone lookup */}
          <div className="card">
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>🔎 Fraud Ring Lookup</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" value={phoneLookup} onChange={e => setPhoneLookup(e.target.value)}
                placeholder="+911234567890" onKeyDown={e => e.key === 'Enter' && lookupRing()} />
              <button className="btn btn-primary" onClick={lookupRing}>Search</button>
            </div>
            {ringResult && (
              <div style={{ marginTop: 14, padding: 14, background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Ring: {ringResult.phone_number}</span>
                  <span className="tag tag-red">{ringResult.victims_count} victims</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Total loss: <strong style={{ color: 'var(--accent-red)' }}>₹{ringResult.total_loss_inr?.toLocaleString('en-IN')}</strong>
                </div>
                {ringResult.victims?.map((v, i) => (
                  <div key={i} style={{ fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 6, marginTop: 6 }}>
                    {v.victim} · {v.loc} · ₹{(v.loss || 0).toLocaleString('en-IN')}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Node Legend</div>
            <div className="graph-legend" style={{ flexDirection: 'column', gap: 10 }}>
              {Object.entries(NODE_COLORS).filter(([k]) => k !== 'Unknown').map(([type, color]) => (
                <div key={type} className="legend-item">
                  <div className="legend-dot" style={{ background: color }} />
                  <span>{type}</span>
                </div>
              ))}
            </div>
            {selectedNode && (
              <div style={{ marginTop: 14, padding: 12, background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: '1px solid var(--border-strong)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Selected Node</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{selectedNode.label || selectedNode.id}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Type: {selectedNode.type}</div>
                {selectedNode.amount && <div style={{ fontSize: 11, color: 'var(--accent-red)', marginTop: 2 }}>Loss: ₹{selectedNode.amount?.toLocaleString('en-IN')}</div>}
                {selectedNode.location && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>📍 {selectedNode.location}</div>}
              </div>
            )}
          </div>
        </div>

        {/* Right: graph */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 560, position: 'relative' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Live Fraud Network</span>
            <button className="btn btn-secondary btn-sm" onClick={fetchGraph} disabled={loading}>{loading ? '⏳' : '↺ Refresh'}</button>
          </div>

          {nodeCount === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 460, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🕸️</div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>No complaints in graph yet</div>
              <div style={{ fontSize: 13 }}>Submit a complaint to see the network</div>
            </div>
          ) : (
            <ForceGraph2D
              ref={graphRef}
              graphData={graphData}
              width={520}
              height={490}
              backgroundColor="#0d1424"
              nodeLabel={n => `${n.type}: ${n.label || n.id}`}
              nodeColor={n => NODE_COLORS[n.type] || NODE_COLORS.Unknown}
              nodeRelSize={6}
              linkColor={() => 'rgba(255,255,255,0.15)'}
              linkWidth={1.5}
              linkDirectionalArrowLength={4}
              linkDirectionalArrowRelPos={1}
              onNodeClick={n => setSelectedNode(n)}
              nodeCanvasObject={(node, ctx, globalScale) => {
                const color = NODE_COLORS[node.type] || NODE_COLORS.Unknown
                ctx.beginPath()
                ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI)
                ctx.fillStyle = color
                ctx.fill()
                ctx.strokeStyle = color + '55'
                ctx.lineWidth = 3
                ctx.stroke()
                if (globalScale > 1.5) {
                  ctx.font = `${10 / globalScale}px Inter`
                  ctx.fillStyle = 'rgba(255,255,255,0.7)'
                  ctx.textAlign = 'center'
                  ctx.fillText(String(node.label || node.id).slice(0, 16), node.x, node.y + 12)
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
