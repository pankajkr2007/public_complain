import { motion } from 'framer-motion'
import { Shield, User, Download } from 'lucide-react'
import clsx from 'clsx'
import { ComplaintIdDisplay, SeverityBadge, ConfidenceBar } from '@/components/ui'
import { DEPARTMENTS, downloadFIR } from '@/lib/api'

// ── Complaint result card shown inside chat ──────────────────────
function ComplaintCard({ data }) {
  const dept    = DEPARTMENTS[data.type] || 'General Crimes Division'
  const sentEmj = { Calm: '😌', Distressed: '😢', Urgent: '🚨', Angry: '😠' }[data.sentiment] || '😐'
  const langLbl = { en: 'English', hi: 'हिंदी', te: 'తెలుగు' }[data.originalLanguage] || 'English'

  return (
    <motion.div
      initial={{ opacity: 0, scale: .97, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: .4, ease: [.16, 1, .3, 1] }}
      className="mt-3 rounded-2xl overflow-hidden border border-azure-400/28"
      style={{ background: 'rgba(56,189,248,0.07)' }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b border-white/5 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(99,102,241,0.1))' }}
      >
        <div>
          <p className="text-[9px] font-bold text-azure-400 uppercase tracking-widest mb-1.5">Complaint Filed ✓</p>
          <ComplaintIdDisplay id={data.id} />
        </div>
        <SeverityBadge severity={data.severity} />
      </div>

      {/* Details grid */}
      <div className="p-4 grid grid-cols-2 gap-2.5">
        {[
          ['Type',      data.type],
          ['Department',dept],
          ['Date',      data.date     || 'Not specified'],
          ['Location',  data.location || 'Not specified'],
          ['Sentiment', `${sentEmj} ${data.sentiment}`],
          ['Language',  langLbl],
        ].map(([l, v]) => (
          <div key={l} className="bg-white/4 rounded-xl px-3 py-2">
            <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">{l}</p>
            <p className="text-xs text-slate-200 font-medium truncate" title={v}>{v}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      {data.description && (
        <div className="px-4 pb-3">
          <div className="bg-white/4 rounded-xl px-4 py-3">
            <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1.5">Description</p>
            <p className="text-xs text-slate-300 leading-relaxed">{data.description}</p>
          </div>
        </div>
      )}

      {/* AI Confidence */}
      {data.confidence && (
        <div className="px-4 pb-3">
          <ConfidenceBar value={data.confidence} />
        </div>
      )}

      {/* Download FIR */}
      <div className="px-4 pb-4">
        <button
          onClick={() => downloadFIR(data)}
          className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-semibold"
        >
          <Download className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Download FIR Draft</span>
        </button>
      </div>
    </motion.div>
  )
}

// ── Single chat message bubble ───────────────────────────────────
export default function ChatMessage({ message }) {
  const isBot = message.role === 'assistant'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .32, ease: [.16, 1, .3, 1] }}
      className={clsx('flex gap-3', isBot ? 'flex-row' : 'flex-row-reverse')}
    >
      {/* Avatar */}
      <div className={clsx(
        'w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-sm mt-0.5',
        isBot ? 'bg-azure-400/15 border border-azure-400/25' : 'bg-emerald-400/15 border border-emerald-400/25'
      )}>
        {isBot
          ? <Shield className="w-4 h-4 text-azure-300" />
          : <User   className="w-4 h-4 text-emerald-300" />}
      </div>

      {/* Content */}
      <div className={clsx('max-w-[78%]', isBot ? 'items-start' : 'items-end flex flex-col')}>
        {message.content && (
          <div className={clsx(
            'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
            isBot  ? 'bubble-bot rounded-tl-sm text-slate-200' : 'bubble-user rounded-tr-sm text-slate-100',
            message.isError && '!bg-red-500/8 !border-red-500/30 text-red-300'
          )} style={{ whiteSpace: 'pre-wrap' }}>
            {message.content}
          </div>
        )}
        {message.complaintData && <ComplaintCard data={message.complaintData} />}
        <p className={clsx('text-[10px] text-slate-600 mt-1 px-1', isBot ? 'text-left' : 'text-right')}>
          {message.time}
        </p>
      </div>
    </motion.div>
  )
}
