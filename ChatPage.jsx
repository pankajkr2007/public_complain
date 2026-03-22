import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, RotateCcw, Info, RefreshCw } from 'lucide-react'
import { useComplaint } from '@/context/ComplaintContext'
import ChatMessage from '@/components/chat/ChatMessage'
import ChatInput   from '@/components/chat/ChatInput'
import {
  LangSelector, TypingIndicator, Card,
  StatusBadge, ComplaintIdDisplay, AlertBanner
} from '@/components/ui'
import {
  apiService, WELCOME_MESSAGES, tstamp
} from '@/lib/api'

// ── Backend URL hint shown when offline ───────────────────────────
const BACKEND_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

// ── Sidebar ───────────────────────────────────────────────────────
function Sidebar({ current }) {
  return (
    <div className="w-64 flex-shrink-0 space-y-4">
      {current && (
        <Card glow className="p-4">
          <p className="text-[9px] font-bold text-azure-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Active Complaint
          </p>
          <ComplaintIdDisplay id={current.id} />
          <div className="mt-3 space-y-2">
            {[
              ['Status',   <StatusBadge status={current.status} />],
              ['Type',     current.type],
              ['Severity', current.severity],
            ].map(([l, v]) => (
              <div key={l} className="flex justify-between items-center pb-2 border-b border-white/4 last:border-0 last:pb-0">
                <span className="text-xs text-slate-500">{l}</span>
                <span className="text-xs text-slate-200 font-medium">{typeof v === 'string' ? v : v}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* AI Provider badge */}
      <div className="glass rounded-xl p-3 flex items-center gap-3 border border-emerald-500/20">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-base flex-shrink-0">🤖</div>
        <div>
          <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">AI Provider</p>
          <p className="text-xs text-slate-300 font-medium">Google Gemini</p>
          <p className="text-[9px] text-slate-600">Free tier · gemini-1.5-flash</p>
        </div>
      </div>

      <Card className="p-4">
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-3">Filing Tips</p>
        {[
          'Describe when & where it happened',
          'Include any suspect details',
          'Mention financial losses + amounts',
          'Note witnesses or evidence present',
        ].map(t => (
          <div key={t} className="flex gap-2 mb-2 last:mb-0 items-start">
            <span className="text-azure-400 flex-shrink-0 mt-0.5 text-xs">›</span>
            <span className="text-xs text-slate-500 leading-snug">{t}</span>
          </div>
        ))}
      </Card>

      <div className="glass rounded-xl p-4 border border-red-500/20">
        <p className="text-[9px] font-bold text-red-400 uppercase tracking-widest mb-3">Emergency Numbers</p>
        {[
          ['Police',          '100'],
          ['National Emerg.', '112'],
          ["Women's Helpline", '1091'],
          ['Cyber Crime',     '1930'],
        ].map(([l, n]) => (
          <div key={l} className="flex justify-between items-center mb-2 last:mb-0">
            <span className="text-xs text-slate-500">{l}</span>
            <a href={`tel:${n}`} className="font-mono font-bold text-red-400 text-sm hover:text-red-300">{n}</a>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Chat Page ──────────────────────────────────────────────────────
export default function ChatPage() {
  const { currentComplaint, setCurrentComplaint, storeComplaint } = useComplaint()
  const [messages,    setMessages]    = useState([])
  const [history,     setHistory]     = useState([])
  const [loading,     setLoading]     = useState(false)
  const [lang,        setLang]        = useState('en')
  const [backend,     setBackend]     = useState(null)   // null|true|false
  const [retryCount,  setRetryCount]  = useState(0)
  const [showSidebar, setShowSidebar] = useState(true)
  const bottomRef = useRef(null)

  // Init welcome message
  useEffect(() => {
    setMessages([{
      id: 'welcome', role: 'assistant',
      content: WELCOME_MESSAGES[lang] || WELCOME_MESSAGES.en,
      time: tstamp(),
    }])
    setHistory([])
  }, [lang])

  // Ping backend
  const pingBackend = useCallback(() => {
    setBackend(null)
    apiService.health()
      .then(() => setBackend(true))
      .catch(() => setBackend(false))
  }, [])

  useEffect(() => { pingBackend() }, [pingBackend])

  // Auto-scroll
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const addMsg = useCallback(msg => {
    setMessages(prev => [...prev, { ...msg, id: `${Date.now()}-${Math.random()}`, time: tstamp() }])
  }, [])

  const handleSend = useCallback(async text => {
    if (!backend) {
      addMsg({
        role: 'assistant', isError: true,
        content: `⚠️ Backend is not running.\n\nPlease start the backend server:\n\n  cd backend\n  npm install\n  npm run dev\n\nThen click the retry button (↺) above.`,
      })
      return
    }

    addMsg({ role: 'user', content: text })
    const newHist = [...history, { role: 'user', content: text }]
    setLoading(true)

    try {
      const data  = await apiService.chat(text, history, lang)
      const reply = data.reply || data.message || ''
      const cd    = data.complaintData

      addMsg({ role: 'assistant', content: reply, complaintData: cd || undefined })
      if (cd) storeComplaint({ ...cd, id: data.complaintId || cd.id })
      setHistory([...newHist, { role: 'assistant', content: reply }])
      setRetryCount(0)
    } catch (err) {
      console.error('[ChatPage]', err)
      const isQuota = err.message.includes('quota') || err.message.includes('429')
      addMsg({
        role: 'assistant', isError: true,
        content: isQuota
          ? `⚠️ Gemini free tier quota reached. Please wait a minute and try again.`
          : `⚠️ Error: ${err.message}\n\nMake sure backend is running at ${BACKEND_URL}`,
      })
      setRetryCount(p => p + 1)
    } finally {
      setLoading(false)
    }
  }, [history, lang, backend, addMsg, storeComplaint])

  const reset = () => {
    setMessages([{
      id: 'w', role: 'assistant',
      content: WELCOME_MESSAGES[lang],
      time: tstamp(),
    }])
    setHistory([])
    setCurrentComplaint(null)
    setRetryCount(0)
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col">

      {/* Backend offline banner */}
      {backend === false && (
        <AlertBanner type="error">
          ⚠️ Backend offline — start it with{' '}
          <code className="bg-black/30 px-1.5 py-0.5 rounded font-mono mx-1">cd backend && npm run dev</code>
          then click{' '}
          <button onClick={pingBackend} className="underline font-semibold">Retry</button>
        </AlertBanner>
      )}

      {/* Quota warning */}
      {retryCount >= 2 && backend && (
        <AlertBanner type="warning">
          Getting errors? Gemini free tier has rate limits. Wait 60 seconds then{' '}
          <button onClick={() => setRetryCount(0)} className="underline font-semibold">dismiss</button>
        </AlertBanner>
      )}

      <div className="flex-1 flex max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 gap-6">

        {/* ── Chat column ───────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 gap-4">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-azure-400/15 border border-azure-400/25 flex items-center justify-center shadow-glow-sm">
                <Shield className="w-5 h-5 text-azure-300" />
              </div>
              <div>
                <h1 className="font-display font-bold text-white text-lg leading-none mb-1">
                  AI Complaint Assistant
                </h1>
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${backend ? 'bg-emerald-400 animate-pulse' : backend === false ? 'bg-red-400' : 'bg-amber-400 animate-pulse'}`} />
                  <span className="text-xs text-slate-500">
                    {backend === null ? 'Connecting to Gemini…' : backend ? 'Gemini AI · Ready' : 'Backend offline'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <LangSelector value={lang} onChange={setLang} />
              <button onClick={pingBackend} title="Retry connection"
                className="w-9 h-9 glass rounded-xl border border-white/8 flex items-center justify-center text-slate-500 hover:text-azure-400 hover:border-azure-400/25 transition">
                <RefreshCw className="w-4 h-4" />
              </button>
              <button onClick={reset} title="New conversation"
                className="w-9 h-9 glass rounded-xl border border-white/8 flex items-center justify-center text-slate-500 hover:text-white hover:border-azure-400/25 transition">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => setShowSidebar(p => !p)} title="Toggle sidebar"
                className="w-9 h-9 glass rounded-xl border border-white/8 flex items-center justify-center text-slate-500 hover:text-white hover:border-azure-400/25 transition lg:hidden">
                <Info className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Message area */}
          <Card className="flex-1 flex flex-col p-4 sm:p-5 min-h-[420px] max-h-[calc(100vh-330px)] overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              <AnimatePresence initial={false}>
                {messages.map(m => <ChatMessage key={m.id} message={m} />)}
              </AnimatePresence>
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>
          </Card>

          {/* Input */}
          <ChatInput onSend={handleSend} loading={loading} lang={lang} disabled={!backend} />
        </div>

        {/* ── Sidebar ──────────────────────────────────────────── */}
        <AnimatePresence>
          {showSidebar && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 256 }}
              exit={{ opacity: 0, width: 0 }}
              className="hidden lg:block flex-shrink-0 overflow-hidden"
              style={{ minWidth: 256 }}
            >
              <Sidebar current={currentComplaint} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
