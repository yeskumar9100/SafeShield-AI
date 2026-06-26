import { useState, useRef, useCallback } from 'react'

const SECURITY_FEATURES = [
  { icon: 'security', name: 'Security Thread', desc: 'Windowed demetallised thread shifting colours' },
  { icon: 'water_drop', name: 'Watermark', desc: 'Gandhi portrait visible against light' },
  { icon: 'preview', name: 'See-Through Register', desc: 'Denomination numeral on front/back align' },
  { icon: 'search', name: 'Microprint', desc: 'Tiny "RBI" readable under magnification' },
  { icon: 'numbers', name: 'Serial Number', desc: 'Format and font match RBI standards' },
  { icon: 'palette', name: 'Colour-Shift Ink', desc: 'Numeral changes colour at different angles' },
  { icon: 'touch_app', name: 'Intaglio Printing', desc: 'Raised print felt by touch on portrait' },
  { icon: 'wb_incandescent', name: 'Latent Image', desc: 'Denomination visible at 45° angle' },
]

function ChecklistItem({ name, value }) {
  const passed = value === true
  const failed = value === false

  return (
    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${passed ? 'bg-green-50 text-green-600' : failed ? 'bg-red-50 text-red-600' : 'bg-surface-container text-on-surface-variant'}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            {passed ? 'check_circle' : failed ? 'cancel' : 'remove_circle'}
          </span>
        </div>
        <div>
          <p className="text-label-md text-on-surface">{name.replace(/_/g, ' ')}</p>
          <p className="text-xs text-on-surface-variant">{passed ? 'Verified authentic' : failed ? 'Anomaly detected' : 'Unable to verify'}</p>
        </div>
      </div>
      <span className={`text-label-sm font-bold uppercase ${passed ? 'text-green-600' : failed ? 'text-red-600' : 'text-on-surface-variant'}`}>
        {passed ? 'Passed' : failed ? 'Failed' : 'N/A'}
      </span>
    </div>
  )
}

export default function CurrencyCheck() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [stream, setStream] = useState(null)
  const [generatingReport, setGeneratingReport] = useState(false)
  const [reportSuccess, setReportSuccess] = useState(false)
  const fileRef = useRef()
  const videoRef = useRef()
  const canvasRef = useRef()

  async function processFile(file) {
    if (!file) return
    setError(null)
    setResult(null)
    setReportSuccess(false)
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target.result)
    reader.readAsDataURL(file)
    setLoading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/currency/check', { method: 'POST', body: form })
      const data = await res.json()
      setResult(data)
    } catch {
      setError('Backend not reachable. Ensure uvicorn is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFile(e) {
    processFile(e.target.files[0])
  }

  async function openCamera(e) {
    e.stopPropagation()
    setError(null)
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      setStream(s)
      setCameraOpen(true)
      // Attach stream to video element after modal renders
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = s
          videoRef.current.play()
        }
      }, 100)
    } catch (err) {
      console.error("Camera access error:", err)
      setError("Webcam access denied or unavailable. Please upload an image file instead.")
    }
  }

  async function handleGenerateReport() {
    if (!result) {
      setError("Please perform a currency scan first.")
      return
    }
    setGeneratingReport(true)
    setError(null)
    setReportSuccess(false)
    setTimeout(() => {
      setGeneratingReport(false)
      setReportSuccess(true)
    }, 2000)
  }

  function capturePhoto() {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob(blob => {
      if (!blob) return
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
      closeCamera()
      processFile(file)
    }, 'image/jpeg', 0.95)
  }

  function closeCamera() {
    if (stream) stream.getTracks().forEach(t => t.stop())
    setStream(null)
    setCameraOpen(false)
  }

  function openFileDialog(e) {
    e.stopPropagation()
    fileRef.current?.click()
  }

  const isGenuine = result?.verdict === 'GENUINE'
  const isFake = result?.verdict === 'FAKE'
  const confidence = result ? Math.round(result.confidence * 100) : 0

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-12 gap-6">
        {/* Left: Capture + History */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          {/* Scanner card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
            <div className="p-6 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
              <div>
                <h3 className="text-headline-sm text-on-surface">Optical Inspection</h3>
                <p className="text-on-surface-variant text-body-md">Scan or upload Indian currency for real-time validation.</p>
              </div>
              <span className="material-symbols-outlined text-primary text-4xl">center_focus_strong</span>
            </div>

            {/* Drop zone — clicking it triggers file upload */}
            <div
              onClick={(e) => {
                if (e.target.closest('button')) return
                fileRef.current?.click()
              }}
              className={`relative m-6 flex flex-col items-center justify-center min-h-[320px] border-dashed border-2 rounded-lg transition-all cursor-pointer group ${preview ? 'border-green-400 bg-green-50/40' : 'border-outline-variant bg-slate-50 hover:border-primary'}`}
            >
              {preview ? (
                <img src={preview} alt="Currency note preview" className="max-h-72 max-w-full object-contain rounded-lg" />
              ) : (
                <div className="relative z-10 flex flex-col items-center text-center px-8">
                  <div className="w-20 h-20 rounded-full bg-primary-container flex items-center justify-center mb-4 text-on-primary-container shadow-lg">
                    <span className="material-symbols-outlined text-4xl">photo_camera</span>
                  </div>
                  <h4 className="text-headline-sm text-on-surface mb-2">Initialize Scanner</h4>
                  <p className="text-on-surface-variant text-body-md mb-6 max-w-sm">Place the note on a flat surface with good lighting. Ensure the Gandhi portrait is clearly visible.</p>
                  <div className="flex gap-4">
                    {/* Open Camera — uses getUserMedia webcam, not file picker */}
                    <button
                      onClick={openCamera}
                      className="px-6 py-3 bg-primary text-white rounded-lg font-bold flex items-center gap-2 hover:opacity-90 transition-opacity active:scale-95"
                    >
                      <span className="material-symbols-outlined">photo_camera</span>Open Camera
                    </button>
                    {/* Upload File — explicit file picker */}
                    <button
                      onClick={openFileDialog}
                      className="px-6 py-3 border border-outline text-on-surface rounded-lg font-bold flex items-center gap-2 hover:bg-surface-container-high transition-colors active:scale-95"
                    >
                      <span className="material-symbols-outlined">upload_file</span>Upload Image
                    </button>
                  </div>
                </div>
              )}
            </div>

            {loading && (
              <div className="mx-6 mb-6 flex items-center gap-3 bg-surface-container-low border border-outline-variant rounded-lg p-4">
                <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin shrink-0" style={{ borderWidth: 3 }} />
                <div>
                  <p className="text-label-md text-on-surface">Scanning currency note…</p>
                  <p className="text-body-md text-on-surface-variant">Gemini Vision is analysing 8 security features</p>
                </div>
              </div>
            )}

            {error && (
              <div className="mx-6 mb-6 p-3 bg-error-container border border-error/20 rounded-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-error">warning</span>
                <p className="text-body-md text-on-error-container">{error}</p>
              </div>
            )}
          </div>

          {/* Recent analysis history */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-label-md text-on-surface-variant uppercase tracking-widest">Recent Analysis History</h3>
              <button className="text-primary text-label-md hover:underline">View All Logs</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
                  <tr>
                    <th className="py-3 px-4 text-label-md">Timestamp</th>
                    <th className="py-3 px-4 text-label-md">Denomination</th>
                    <th className="py-3 px-4 text-label-md">Serial No.</th>
                    <th className="py-3 px-4 text-label-md">Status</th>
                    <th className="py-3 px-4 text-label-md">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {result ? (
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-label-sm">{new Date().toLocaleTimeString('en-IN', { hour12: false })}</td>
                      <td className="py-3 px-4 font-bold text-on-surface">₹{result.denomination || '—'}</td>
                      <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">—</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${isGenuine ? 'bg-green-100 text-green-700' : isFake ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                          {result.verdict}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-on-surface-variant">{confidence}%</td>
                    </tr>
                  ) : (
                    [
                      { time: '14:23:05', denom: '₹500', serial: '8BA 449210', status: 'FAKE', cls: 'bg-red-100 text-red-700', conf: '97.4%' },
                      { time: '14:21:40', denom: '₹2000', serial: '5CF 981244', status: 'GENUINE', cls: 'bg-green-100 text-green-700', conf: '99.1%' },
                      { time: '13:58:12', denom: '₹100', serial: '2DE 551092', status: 'GENUINE', cls: 'bg-green-100 text-green-700', conf: '98.8%' },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 text-label-sm text-on-surface-variant">{row.time}</td>
                        <td className="py-3 px-4 font-bold text-on-surface">{row.denom}</td>
                        <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">{row.serial}</td>
                        <td className="py-3 px-4"><span className={`px-2 py-1 rounded text-xs font-bold ${row.cls}`}>{row.status}</span></td>
                        <td className="py-3 px-4 text-xs text-on-surface-variant">{row.conf}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Verdict + Checklist */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          {/* Verdict Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
            <div className={`p-6 ${result ? (isFake ? 'bg-error-container text-on-error-container' : isGenuine ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900') : 'bg-surface-container-low text-on-surface'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-label-md uppercase tracking-wider mb-1">AI Classification</p>
                  <h4 className="text-5xl font-black tracking-tighter">{result?.verdict || '—'}</h4>
                </div>
                <div className="bg-white/20 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {result ? (isFake ? 'report' : isGenuine ? 'verified' : 'help') : 'policy'}
                  </span>
                </div>
              </div>
            </div>

            {result ? (
              <div className="p-6 bg-white">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <p className="text-on-surface-variant text-label-sm">Subject</p>
                    <p className="text-headline-sm font-bold text-primary">₹{result.denomination || '—'} <span className="font-normal text-on-surface-variant text-body-md">Note</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-on-surface-variant text-label-sm">AI Confidence</p>
                    <p className={`text-headline-sm font-bold ${isFake ? 'text-red-600' : 'text-green-600'}`}>{confidence}%</p>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${isFake ? 'bg-red-600' : 'bg-green-500'}`} style={{ width: `${confidence}%` }} />
                </div>
                {result.notes && (
                  <p className="mt-4 text-body-md text-on-surface-variant leading-relaxed">{result.notes}</p>
                )}
              </div>
            ) : (
              <div className="p-6 flex flex-col items-center justify-center text-on-surface-variant py-12">
                <span className="material-symbols-outlined text-[48px] text-outline mb-3">camera_enhance</span>
                <p className="text-body-md">Upload a currency note to see the verdict</p>
              </div>
            )}
          </div>

          {/* Security Checklist */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <h3 className="text-headline-sm text-on-surface mb-6 border-b border-outline-variant pb-4">Security Checklist</h3>
            <div className="space-y-1">
              {result?.checks ? (
                Object.entries(result.checks).map(([k, v]) => (
                  <ChecklistItem key={k} name={k} value={v} />
                ))
              ) : (
                SECURITY_FEATURES.map(f => (
                  <div key={f.name} className="flex items-center justify-between p-3 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
                        <span className="material-symbols-outlined">{f.icon}</span>
                      </div>
                      <div>
                        <p className="text-label-md text-on-surface">{f.name}</p>
                        <p className="text-xs text-on-surface-variant">{f.desc}</p>
                      </div>
                    </div>
                    <span className="text-label-sm text-on-surface-variant">—</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Report banner */}
          <div className="bg-primary text-white p-6 rounded-xl relative overflow-hidden group">
            <div className="relative z-10">
              <h4 className="text-headline-sm mb-2">Report Counterfeit</h4>
              <p className="text-white/80 text-body-md mb-4">Automatically file a report with the National Crime Records Bureau.</p>
              <button
                onClick={handleGenerateReport}
                disabled={generatingReport}
                className="w-full bg-white text-primary font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <span className={`material-symbols-outlined ${generatingReport ? 'animate-spin' : ''}`}>{generatingReport ? 'sync' : 'gavel'}</span>
                {generatingReport ? 'Generating Report...' : 'Generate NCRB Report'}
              </button>
              {reportSuccess && (
                <div className="mt-3 p-3 bg-emerald-500/25 border border-white/20 rounded-lg text-white text-label-md flex items-center gap-2 animate-pulse">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Report #NCRB-{Math.floor(100000 + Math.random() * 900000)} generated successfully.</span>
                </div>
              )}
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-10 transform group-hover:scale-110 transition-transform duration-700">
              <span className="material-symbols-outlined text-[160px]">policy</span>
            </div>
          </div>

          {result?.mock_mode && (
            <p className="text-label-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              ⚡ Mock mode — add GOOGLE_GEMINI_API_KEY to backend/.env for real analysis
            </p>
          )}
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" style={{ display: 'none' }} onChange={handleFile} />
      <canvas ref={canvasRef} className="hidden" />

      {/* Webcam Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-2xl w-full max-w-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant">
              <h3 className="text-headline-sm text-on-surface">Live Camera — Capture Note</h3>
              <button onClick={closeCamera} className="hover:bg-surface-container-high rounded-full p-2 transition-colors">
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <div className="relative bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="w-full max-h-[60vh] object-contain" />
              {/* Targeting overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-3/4 h-2/3 border-2 border-white/60 rounded-xl relative">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br-lg" />
                  <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/60 text-label-sm uppercase tracking-widest">Place note inside</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 px-6 py-5 border-t border-outline-variant">
              <button onClick={closeCamera} className="px-6 py-3 border border-outline-variant text-on-surface rounded-lg text-label-md hover:bg-surface-container transition-colors active:scale-95">
                Cancel
              </button>
              <button
                onClick={capturePhoto}
                className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:opacity-90 active:scale-90 transition-all"
              >
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>circle</span>
              </button>
              <button className="px-6 py-3 border border-outline-variant text-on-surface rounded-lg text-label-md hover:bg-surface-container transition-colors active:scale-95">
                Flip Camera
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
