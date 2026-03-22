import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, RefreshCw, Zap, X } from 'lucide-react'
import clsx from 'clsx'
import {
  Card, StatCard, StatusBadge, SeverityBadge,
  ConfidenceBar, ComplaintIdDisplay, EmptyState, Spinner
} from '@/components/ui'
import { apiService, MOCK_COMPLAINTS, COMPLAINT_TYPES, DEPARTMENTS, STATUS_CFG } from '@/lib/api'

// ── Detail Modal ──────────────────────────────────────────────────
function DetailModal({ c, onClose, onUpdate }) {
  const [busy, setBusy] = useState(false)
  const dept = DEPARTMENTS[c.type] || 'General Crimes Division'

  const changeStatus = async s => {
    setBusy(true)
    try { await onUpdate(c.id, s) } finally { setBusy(false) }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <motion.div
          initial={{ opacity: 0, scale: .96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: .96 }}
          transition={{ duration: .3, ease: [.16, 1, .3, 1] }}
          className="relative glass-strong rounded-3xl max-w-lg w-full max-h-[88vh] overflow-y-auto shadow-glow-sm"
          onClick={e => e.stopPropagation()}
        >
          {/* Sticky header */}
          <div className="sticky top-0 glass-strong px-6 py-5 border-b border-white/6 flex items-center justify-between rounded-t-3xl">
            <div>
              <p className="text-[9px] font-bold text-azure-400 uppercase tracking-widest mb-1.5">Complaint Details</p>
              <ComplaintIdDisplay id={c.id} />
            </div>
            <button onClick={onClose}
              className="w-8 h-8 glass rounded-xl flex items-center justify-center text-slate-500 hover:text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <StatusBadge   status={c.status} />
              <SeverityBadge severity={c.severity} />
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/25">
                {c.type}
              </span>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Department', dept],
                ['Language',   { en: 'English', hi: 'हिंदी', te: 'తెలుగు' }[c.language] || 'English'],
                ['Date',       c.date || '—'],
                ['Complainant',c.userName || c.user || '—'],
              ].map(([l, v]) => (
                <div key={l} className="bg-white/4 rounded-xl px-3 py-2.5">
                  <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">{l}</p>
                  <p className="text-sm text-slate-200 font-medium truncate">{v}</p>
                </div>
              ))}
            </div>

            {/* Location */}
            {c.location && (
              <div className="bg-white/4 rounded-xl px-4 py-3">
                <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1.5">📍 Location</p>
                <p className="text-sm text-slate-200">{c.location}</p>
              </div>
            )}

            {/* Description */}
            <div className="bg-white/4 rounded-xl px-4 py-3">
              <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-2">📝 Description</p>
              <p className="text-sm text-slate-300 leading-relaxed">{c.description}</p>
            </div>

            {/* Confidence */}
            {c.confidence && <ConfidenceBar value={c.confidence} />}

            {/* Status update */}
            <div>
              <p className="text-xs text-slate-500 mb-2 font-medium">Update Status</p>
              <div className="grid grid-cols-3 gap-2">
                {['Pending', 'In Progress', 'Resolved'].map(s => {
                  const cfg    = STATUS_CFG[s]
                  const active = c.status === s
                  return (
                    <button key={s} onClick={() => changeStatus(s)} disabled={active || busy}
                      className={clsx(
                        'py-2 rounded-xl text-xs font-semibold border transition-all',
                        active
                          ? `${cfg.bg} ${cfg.text} ${cfg.border}`
                          : 'bg-white/4 text-slate-500 border-white/8 hover:border-white/20 hover:text-slate-300'
                      )}>
                      {busy ? '…' : s}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ── Table Row ─────────────────────────────────────────────────────
function Row({ c, onSelect, onUpdate }) {
  return (
    <motion.tr
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="border-b border-white/4 hover:bg-white/[0.02] transition-colors cursor-pointer"
      onClick={() => onSelect(c)}
    >
      <td className="px-4 py-3.5">
        <p className="font-mono text-azure-400 text-xs font-semibold">{c.id}</p>
        <p className="text-[10px] text-slate-600 mt-0.5">{c.date}</p>
      </td>
      <td className="px-4 py-3.5">
        <p className="text-sm text-slate-200 font-medium">{c.type}</p>
        <p className="text-xs text-slate-600 truncate max-w-[200px]" title={c.description}>{c.description}</p>
      </td>
      <td className="px-4 py-3.5"><SeverityBadge severity={c.severity} /></td>
      <td className="px-4 py-3.5"><StatusBadge   status={c.status} /></td>
      <td className="px-4 py-3.5 hidden xl:table-cell">
        <p className="text-xs text-slate-400">{c.userName || c.user || '—'}</p>
      </td>
      <td className="px-4 py-3.5 hidden lg:table-cell">
        {c.confidence && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-14 bg-white/5 rounded-full overflow-hidden">
              <div
                className={clsx('h-full rounded-full', c.confidence >= 90 ? 'bg-emerald-400' : c.confidence >= 75 ? 'bg-azure-400' : 'bg-amber-400')}
                style={{ width: `${c.confidence}%` }}
              />
            </div>
            <span className="text-xs text-slate-600">{c.confidence}%</span>
          </div>
        )}
      </td>
      <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
        <select
          value={c.status}
          onChange={e => onUpdate(c.id, e.target.value)}
          className="bg-white/6 border border-white/10 rounded-lg text-xs text-slate-300 px-2 py-1.5 focus:outline-none focus:border-azure-400/40 cursor-pointer"
        >
          {Object.keys(STATUS_CFG).map(s => (
            <option key={s} value={s} className="bg-[#040d1e]">{s}</option>
          ))}
        </select>
      </td>
    </motion.tr>
  )
}

// ── Dashboard Page ────────────────────────────────────────────────
export default function DashboardPage() {
  const [complaints, setComplaints] = useState(MOCK_COMPLAINTS)
  const [loading,    setLoading]    = useState(false)
  const [typeF,      setTypeF]      = useState('All')
  const [sevF,       setSevF]       = useState('All')
  const [statF,      setStatF]      = useState('All')
  const [search,     setSearch]     = useState('')
  const [selected,   setSelected]   = useState(null)
  const [isLive,     setIsLive]     = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const d = await apiService.getComplaints()
      if (d.data?.length) { setComplaints(d.data); setIsLive(true) }
      else { setComplaints(MOCK_COMPLAINTS); setIsLive(false) }
    } catch {
      setComplaints(MOCK_COMPLAINTS); setIsLive(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleUpdate = useCallback(async (id, status) => {
    if (isLive) { try { await apiService.updateStatus(id, status) } catch {} }
    setComplaints(p => p.map(c => c.id === id ? { ...c, status } : c))
    setSelected(p => p?.id === id ? { ...p, status } : p)
  }, [isLive])

  // Filtered list
  const filtered = complaints.filter(c => {
    if (typeF  !== 'All' && c.type     !== typeF)  return false
    if (sevF   !== 'All' && c.severity !== sevF)   return false
    if (statF  !== 'All' && c.status   !== statF)  return false
    if (search && ![c.id, c.type, c.description, c.user, c.userName, c.location]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()))) return false
    return true
  })

  const stats = {
    total:    complaints.length,
    pending:  complaints.filter(c => c.status === 'Pending').length,
    progress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    high:     complaints.filter(c => c.severity === 'High').length,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100vh-64px)]">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-1">Complaint Dashboard</h1>
          <p className="text-slate-500 text-sm">
            {isLive ? '🟢 Live data' : '📋 Demo data'} ·{' '}
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 glass rounded-xl border border-white/8 text-sm text-slate-400 hover:text-white hover:border-azure-400/25 transition">
            <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} />
            Refresh
          </button>
          <Link to="/chat"
            className="btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-glow-sm">
            <Zap className="w-4 h-4 relative z-10" />
            <span className="relative z-10">New Complaint</span>
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total"       value={stats.total}    icon="📋" color="azure"   />
        <StatCard label="Pending"     value={stats.pending}  icon="⏳" color="amber"   />
        <StatCard label="In Progress" value={stats.progress} icon="🔍" color="indigo"  />
        <StatCard label="Resolved"    value={stats.resolved} icon="✅" color="emerald" />
        <StatCard label="High Sev."   value={stats.high}     icon="🚨" color="red"     />
      </div>

      {/* Filter bar */}
      <Card className="p-4 mb-5">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by ID, type, location, description…"
              className="w-full bg-white/4 border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-azure-400/40 transition"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
              </button>
            )}
          </div>

          {/* Dropdowns */}
          {[
            [typeF,  setTypeF,  ['All', ...COMPLAINT_TYPES],              'All Types'      ],
            [sevF,   setSevF,   ['All', 'High', 'Medium', 'Low'],         'All Severities' ],
            [statF,  setStatF,  ['All', ...Object.keys(STATUS_CFG)],      'All Statuses'   ],
          ].map(([v, set, opts, ph], i) => (
            <select key={i} value={v} onChange={e => set(e.target.value)}
              className="bg-white/4 border border-white/8 rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-azure-400/40 cursor-pointer">
              {opts.map(o => <option key={o} value={o} className="bg-[#040d1e]">{o === 'All' ? ph : o}</option>)}
            </select>
          ))}

          {(typeF !== 'All' || sevF !== 'All' || statF !== 'All' || search) && (
            <button
              onClick={() => { setTypeF('All'); setSevF('All'); setStatF('All'); setSearch('') }}
              className="text-xs text-slate-600 hover:text-slate-400 underline whitespace-nowrap px-1"
            >
              Clear all
            </button>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="📭"
            title="No complaints found"
            description="Try clearing your filters or file a new complaint."
            action={
              <Link to="/chat"
                className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold">
                <span className="relative z-10">File a Complaint</span>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/6 bg-white/[0.02]">
                  {['Complaint ID', 'Type / Description', 'Severity', 'Status', 'Complainant', 'AI Score', 'Actions'].map((h, i) => (
                    <th key={h} className={clsx(
                      'px-4 py-3 text-left text-[9px] font-bold text-slate-500 uppercase tracking-widest',
                      i === 4 && 'hidden xl:table-cell',
                      i === 5 && 'hidden lg:table-cell',
                    )}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <Row key={c.id} c={c} onSelect={setSelected} onUpdate={handleUpdate} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table footer */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-white/4 flex items-center justify-between">
            <span className="text-xs text-slate-600">
              Showing {filtered.length} of {complaints.length} complaints
            </span>
            <span className="text-xs text-slate-600">{isLive ? '🟢 Live' : '📋 Demo'}</span>
          </div>
        )}
      </Card>

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <DetailModal c={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />
        )}
      </AnimatePresence>
    </div>
  )
}
