import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, CheckCircle } from 'lucide-react'
import clsx from 'clsx'
import { SEVERITY_CFG, STATUS_CFG, LANGUAGES } from '@/lib/api'

// ── Card ─────────────────────────────────────────────────────────
export function Card({ children, className = '', hover = false, glow = false, ...props }) {
  return (
    <div
      className={clsx(
        'glass rounded-2xl shadow-card transition-all duration-300',
        hover && 'hover:shadow-[0_8px_40px_rgba(0,0,0,0.5),0_0_30px_rgba(56,189,248,0.08)] hover:border-azure-400/25 cursor-pointer',
        glow  && 'shadow-glow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// ── SeverityBadge ────────────────────────────────────────────────
export function SeverityBadge({ severity }) {
  const c = SEVERITY_CFG[severity] || SEVERITY_CFG.Medium
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border',
      c.bg, c.text, c.border
    )}>
      <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', c.dot)} />
      {severity}
    </span>
  )
}

// ── StatusBadge ──────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const c = STATUS_CFG[status] || STATUS_CFG['Pending']
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border',
      c.bg, c.text, c.border
    )}>
      <span className="text-[10px]">{c.icon}</span>
      {status}
    </span>
  )
}

// ── Spinner ──────────────────────────────────────────────────────
export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div className={clsx('relative flex-shrink-0', sizes[size], className)}>
      <div className="absolute inset-0 rounded-full border-2 border-azure-400/20" />
      <div className="absolute inset-0 rounded-full border-2 border-t-azure-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
    </div>
  )
}

// ── TypingIndicator ──────────────────────────────────────────────
export function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="w-8 h-8 rounded-xl bg-azure-400/15 border border-azure-400/20 flex items-center justify-center flex-shrink-0 text-sm">
        🛡️
      </div>
      <div className="bubble-bot px-4 py-3 rounded-2xl rounded-tl-sm">
        <div className="flex gap-1.5 items-center">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      </div>
    </div>
  )
}

// ── LangSelector ─────────────────────────────────────────────────
export function LangSelector({ value, onChange }) {
  return (
    <div className="flex gap-1 p-1 glass rounded-xl">
      {Object.entries(LANGUAGES).map(([code, { flag, native }]) => (
        <button
          key={code}
          onClick={() => onChange(code)}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
            value === code
              ? 'bg-gradient-to-r from-azure-500/20 to-electric-500/20 border border-azure-400/30 text-white'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          )}
        >
          <span className="text-sm">{flag}</span>
          {native}
        </button>
      ))}
    </div>
  )
}

// ── StatCard ─────────────────────────────────────────────────────
export function StatCard({ label, value, icon, color = 'azure' }) {
  const palette = {
    azure:   { text: 'text-azure-400',   from: 'from-azure-400/10'   },
    indigo:  { text: 'text-indigo-400',  from: 'from-indigo-400/10'  },
    emerald: { text: 'text-emerald-400', from: 'from-emerald-400/10' },
    amber:   { text: 'text-amber-400',   from: 'from-amber-400/10'   },
    red:     { text: 'text-red-400',     from: 'from-red-400/10'     },
  }
  const { text, from } = palette[color] || palette.azure
  return (
    <Card className="p-5 relative overflow-hidden">
      <div className={clsx('absolute inset-0 bg-gradient-to-br to-transparent opacity-60', from)} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">{label}</span>
          <span className="text-xl">{icon}</span>
        </div>
        <div className={clsx('font-display text-3xl font-bold', text)}>{value}</div>
      </div>
    </Card>
  )
}

// ── ComplaintIdDisplay ───────────────────────────────────────────
export function ComplaintIdDisplay({ id }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div
      onClick={copy}
      title="Click to copy"
      className="inline-flex items-center gap-2 glass px-3 py-1.5 rounded-lg cursor-pointer hover:border-azure-400/30 transition-all group"
    >
      <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">ID</span>
      <span className="font-mono text-azure-400 font-semibold text-sm">{id}</span>
      {copied
        ? <CheckCircle className="w-3 h-3 text-emerald-400" />
        : <Copy className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />}
    </div>
  )
}

// ── ConfidenceBar ────────────────────────────────────────────────
export function ConfidenceBar({ value }) {
  const color = value >= 90 ? 'from-emerald-500 to-emerald-400'
              : value >= 75 ? 'from-azure-500 to-azure-400'
              : 'from-amber-500 to-amber-400'
  const text  = value >= 90 ? 'text-emerald-400'
              : value >= 75 ? 'text-azure-400'
              : 'text-amber-400'
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-slate-500">AI Confidence</span>
        <span className={clsx('font-semibold', text)}>{value}%</span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: .8, ease: 'easeOut', delay: .2 }}
          className={clsx('h-full rounded-full bg-gradient-to-r', color)}
        />
      </div>
    </div>
  )
}

// ── EmptyState ───────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-30">{icon}</div>
      <h3 className="font-display font-semibold text-lg text-slate-300 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm max-w-xs mb-6">{description}</p>
      {action}
    </div>
  )
}

// ── AlertBanner ──────────────────────────────────────────────────
export function AlertBanner({ type = 'warning', children }) {
  const styles = {
    warning: 'bg-amber-500/8 border-amber-500/20 text-amber-300',
    error:   'bg-red-500/8 border-red-500/20 text-red-300',
    success: 'bg-emerald-500/8 border-emerald-500/20 text-emerald-300',
    info:    'bg-blue-500/8 border-blue-500/20 text-blue-300',
  }
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      className={clsx('border rounded-xl px-4 py-2.5 text-xs text-center', styles[type])}
    >
      {children}
    </motion.div>
  )
}
