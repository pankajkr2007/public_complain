import { useState, useRef, useCallback } from 'react'
import { Send, Mic, MicOff } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import { Spinner } from '@/components/ui'
import { LANGUAGES } from '@/lib/api'

const PLACEHOLDERS = {
  en: 'Describe your complaint… Enter to send, Shift+Enter for new line',
  hi: 'अपनी शिकायत यहाँ लिखें… Enter दबाएं भेजने के लिए',
  te: 'మీ ఫిర్యాదును వివరించండి… పంపడానికి Enter నొక్కండి',
}

const QUICK_PROMPTS = [
  { label: '📱 Phone Theft',    text: 'My phone was stolen from me today.' },
  { label: '💳 Bank Fraud',     text: 'Money was fraudulently transferred from my bank account.' },
  { label: '👥 Harassment',    text: 'I am being repeatedly harassed and need police help.' },
  { label: '🚗 Road Accident',  text: 'I was involved in a road accident and need to file a report.' },
  { label: '🔐 Cybercrime',    text: 'I have been a victim of online fraud.' },
]

export default function ChatInput({ onSend, loading, lang }) {
  const [val,       setVal]       = useState('')
  const [listening, setListening] = useState(false)
  const [showQuick, setShowQuick] = useState(true)
  const textRef = useRef(null)
  const recRef  = useRef(null)

  const resize = () => {
    const el = textRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
  }

  const send = useCallback(() => {
    const t = val.trim()
    if (!t || loading) return
    onSend(t)
    setVal('')
    setShowQuick(false)
    if (textRef.current) textRef.current.style.height = 'auto'
  }, [val, loading, onSend])

  const onKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const voice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('Voice input requires Chrome or a Chromium-based browser.'); return }
    if (listening) { recRef.current?.stop(); setListening(false); return }

    const r = new SR()
    recRef.current = r
    r.lang = LANGUAGES[lang]?.code || 'en-IN'
    r.onresult = e => {
      setVal(p => p + (p ? ' ' : '') + e.results[0][0].transcript)
      setListening(false)
      setTimeout(resize, 0)
    }
    r.onerror = () => setListening(false)
    r.onend   = () => setListening(false)
    r.start()
    setListening(true)
  }

  const pick = txt => {
    setVal(txt)
    setShowQuick(false)
    textRef.current?.focus()
    setTimeout(resize, 0)
  }

  return (
    <div className="space-y-2.5">

      {/* Quick prompt chips */}
      <AnimatePresence>
        {showQuick && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-1.5 overflow-hidden"
          >
            {QUICK_PROMPTS.map(q => (
              <button
                key={q.label}
                onClick={() => pick(q.text)}
                className="text-xs px-3 py-1.5 glass rounded-xl border border-white/8 text-slate-500 hover:text-white hover:border-azure-400/30 transition-all whitespace-nowrap"
              >
                {q.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input box */}
      <div className={clsx(
        'glass rounded-2xl border transition-all duration-300 input-ring',
        listening ? 'border-red-400/50 shadow-[0_0_20px_rgba(239,68,68,0.12)]' : 'border-white/10'
      )}>

        {/* Listening waveform */}
        <AnimatePresence>
          {listening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-1 px-4 pt-3"
            >
              {[14, 20, 10, 22, 16, 12, 18].map((h, i) => (
                <div key={i} className="w-0.5 bg-red-400 rounded-full"
                  style={{ height: h, animation: `typingBounce ${.5 + i * .07}s ease-in-out infinite`, animationDelay: `${i * .06}s` }}
                />
              ))}
              <span className="text-xs text-red-300 ml-2">Listening…</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Textarea */}
        <textarea
          ref={textRef}
          value={val}
          onChange={e => { setVal(e.target.value); resize() }}
          onKeyDown={onKey}
          placeholder={PLACEHOLDERS[lang] || PLACEHOLDERS.en}
          rows={1}
          className="w-full bg-transparent text-sm text-slate-200 placeholder-slate-600 resize-none px-4 py-3.5 focus:outline-none leading-relaxed"
          style={{ minHeight: 52, maxHeight: 140 }}
        />

        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 pb-3">
          <div className="flex items-center gap-1">
            <button
              onClick={voice}
              title={listening ? 'Stop' : 'Voice input'}
              className={clsx(
                'w-8 h-8 rounded-xl flex items-center justify-center transition-all',
                listening
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                  : 'text-slate-500 hover:text-azure-400 hover:bg-azure-400/10'
              )}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            {val.length > 100 && (
              <span className={clsx('text-[10px] px-2', val.length > 4000 ? 'text-red-400' : 'text-slate-600')}>
                {val.length}/5000
              </span>
            )}
          </div>

          <motion.button
            onClick={send}
            disabled={!val.trim() || loading}
            whileTap={val.trim() && !loading ? { scale: .93 } : undefined}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
              val.trim() && !loading
                ? 'btn-primary text-white shadow-glow-sm hover:shadow-glow'
                : 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'
            )}
          >
            {loading
              ? <><Spinner size="sm" /><span className="relative z-10 ml-1.5">Processing…</span></>
              : <><span className="relative z-10">Send</span><Send className="w-3.5 h-3.5 relative z-10" /></>
            }
          </motion.button>
        </div>
      </div>

      <p className="text-[10px] text-slate-700 text-center">
        Emergency? Call <strong className="text-red-400">100</strong> (Police) or{' '}
        <strong className="text-red-400">112</strong> (National Emergency) immediately
      </p>
    </div>
  )
}
