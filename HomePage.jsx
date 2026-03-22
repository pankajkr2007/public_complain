import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Zap, ArrowRight, ChevronRight, LayoutDashboard, MessageSquarePlus } from 'lucide-react'
import { Card } from '@/components/ui'

const inView = (delay = 0) => ({
  initial:     { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport:    { once: true },
  transition:  { duration: .55, ease: [.16, 1, .3, 1], delay },
})

const FEATURES = [
  { icon: '🌐', title: 'Multilingual NLP',     desc: 'File in English, हिंदी, or తెలుగు. AI auto-detects language and translates automatically.',          grad: 'from-azure-500/15'   },
  { icon: '🧠', title: 'AI Classification',    desc: 'Claude AI extracts type, severity, and routes to the correct police department instantly.',           grad: 'from-electric-500/15' },
  { icon: '🎤', title: 'Voice Input',          desc: 'Speak your complaint in any supported language using the browser speech API.',                        grad: 'from-purple-500/15'  },
  { icon: '📄', title: 'Auto FIR Draft',       desc: 'AI generates a formal FIR-style document you can download and take to the nearest station.',         grad: 'from-emerald-500/15' },
  { icon: '⏱️', title: 'Real-Time Tracking',  desc: 'Monitor status from Pending → Under Investigation → Resolved with full history.',                    grad: 'from-amber-500/15'   },
  { icon: '🔒', title: 'Secure & Private',     desc: 'Rate limiting, input sanitization, CORS, and Helmet.js protect every request.',                      grad: 'from-red-500/15'     },
]

const STEPS = [
  { n: '01', icon: '🗣️', title: 'Describe',       desc: 'Type or speak your complaint in any supported language.' },
  { n: '02', icon: '🧠', title: 'AI Processes',   desc: 'Claude classifies type, extracts details, determines severity.' },
  { n: '03', icon: '📋', title: 'Structured',      desc: 'Formally structured and routed to the correct police unit.' },
  { n: '04', icon: '📄', title: 'Track & Download',desc: 'Get FIR draft, track status in real-time from the dashboard.' },
]

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center text-center px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(56,189,248,.16) 0%, transparent 65%)' }} />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-azure-500/6 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-electric-500/6 blur-3xl pointer-events-none" />

        {/* Floating icon */}
        <motion.div
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-24 right-16 hidden xl:flex w-20 h-20 glass rounded-2xl items-center justify-center"
        >
          <Shield className="w-10 h-10 text-azure-400/50" />
        </motion.div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Status pill */}
          <motion.div {...inView(0)} className="flex justify-center mb-7">
            <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-azure-400/25 text-xs font-semibold text-azure-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live · AI-Powered · Multilingual
              <ChevronRight className="w-3 h-3 opacity-60" />
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1 {...inView(.04)}
            className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-5">
            File Complaints{' '}
            <span className="gradient-text block sm:inline">Intelligently</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p {...inView(.08)}
            className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-9">
            AI-powered complaint portal for Andhra Pradesh Police. File in{' '}
            <span className="text-azure-300 font-medium">English, हिंदी,</span> or{' '}
            <span className="text-electric-300 font-medium">తెలుగు</span> — voice or text.
            Instant FIR generation and real-time tracking.
          </motion.p>

          {/* CTAs */}
          <motion.div {...inView(.12)} className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            <Link to="/chat"
              className="btn-primary inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-white font-semibold text-base shadow-glow hover:shadow-glow-lg">
              <Zap className="w-5 h-5 relative z-10" />
              <span className="relative z-10">File a Complaint</span>
              <ArrowRight className="w-4 h-4 relative z-10" />
            </Link>
            <Link to="/dashboard"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl glass border border-white/10 text-slate-300 hover:text-white hover:border-azure-400/30 transition-all font-medium">
              <LayoutDashboard className="w-4 h-4" />
              Track Complaint
            </Link>
          </motion.div>

          {/* Stats grid */}
          <motion.div {...inView(.16)} className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[['12,400+','Complaints Filed'],['94.2%','AI Accuracy'],['3','Languages'],['< 2 min','Filing Time']].map(([v, l]) => (
              <div key={l} className="glass rounded-2xl p-4 border border-white/5 text-center">
                <div className="font-display font-bold text-2xl gradient-text-warm">{v}</div>
                <div className="text-[10px] text-slate-500 mt-1">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div {...inView()} className="text-center mb-14">
          <span className="inline-flex items-center gap-2 text-[10px] font-bold text-azure-400 uppercase tracking-widest px-3 py-1.5 glass rounded-full border border-azure-400/20 mb-4">
            Core Features
          </span>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-white mb-3">
            Complaint Filing, <span className="gradient-text">Reimagined</span>
          </h2>
          <p className="text-slate-400 max-w-md mx-auto text-sm">Everything needed to file and track a complaint — in one intelligent interface.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * .07, duration: .5, ease: [.16, 1, .3, 1] }}>
              <Card hover className="p-6 h-full group relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.grad} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-xl glass flex items-center justify-center mb-5 border border-azure-400/20 text-xl">{f.icon}</div>
                  <h3 className="font-display font-semibold text-base text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────── */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <motion.div {...inView()} className="mb-14">
          <span className="inline-flex items-center gap-2 text-[10px] font-bold text-electric-400 uppercase tracking-widest px-3 py-1.5 glass rounded-full border border-electric-400/20 mb-4">
            How It Works
          </span>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-white">
            From Incident to FIR in <span className="gradient-text-warm">2 Minutes</span>
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="absolute top-10 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-azure-400/25 to-transparent hidden lg:block" />
          {STEPS.map((s, i) => (
            <motion.div key={s.n}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * .1 }}>
              <div className="w-20 h-20 mx-auto mb-5 glass rounded-2xl border border-azure-400/20 flex flex-col items-center justify-center gap-1 relative z-10">
                <span className="text-2xl">{s.icon}</span>
                <span className="text-[9px] font-mono text-azure-400/60 font-bold">{s.n}</span>
              </div>
              <h3 className="font-display font-semibold text-white mb-2">{s.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section className="py-16 max-w-3xl mx-auto px-4 sm:px-6">
        <motion.div {...inView()} className="glass rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-azure-500/8 via-electric-500/5 to-transparent" />
          <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full bg-azure-500/7 blur-3xl" />
          <div className="relative z-10">
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-azure-500/25 to-electric-500/25 border border-azure-400/25 flex items-center justify-center">
              <Shield className="w-8 h-8 text-azure-400" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-3">Ready to File?</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto text-sm leading-relaxed">
              For emergencies, always call <strong className="text-red-400">100</strong> (Police) or{' '}
              <strong className="text-red-400">112</strong> (National Emergency) immediately.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/chat"
                className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-white font-semibold shadow-glow hover:shadow-glow-lg">
                <MessageSquarePlus className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Start Complaint</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </Link>
              <Link to="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl glass border border-white/10 text-slate-300 hover:text-white hover:border-azure-400/30 transition-all font-medium text-sm">
                Track Existing Complaint
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-azure-500 to-electric-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs text-slate-500">AI Complaint Portal · Andhra Pradesh Police</span>
        </div>
        <div className="flex items-center gap-5 text-xs text-slate-600">
          <span>Police: <strong className="text-red-400">100</strong></span>
          <span>Emergency: <strong className="text-red-400">112</strong></span>
          <span>Women: <strong className="text-azure-400">1091</strong></span>
          <span>Cyber: <strong className="text-azure-400">1930</strong></span>
        </div>
        <span className="text-xs text-slate-600">Powered by Claude AI · {new Date().getFullYear()}</span>
      </footer>
    </main>
  )
}
