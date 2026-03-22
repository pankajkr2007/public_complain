import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, MessageSquarePlus, LayoutDashboard, Home, Menu, X, Zap } from 'lucide-react'
import clsx from 'clsx'

const LINKS = [
  { to: '/',          label: 'Home',           icon: Home             },
  { to: '/chat',      label: 'File Complaint', icon: MessageSquarePlus },
  { to: '/dashboard', label: 'Dashboard',      icon: LayoutDashboard  },
]

export default function Navbar() {
  const { pathname }   = useLocation()
  const [scrolled,     setScrolled]   = useState(false)
  const [mobileOpen,   setMobileOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => setMobileOpen(false), [pathname])

  return (
    <>
      <nav className={clsx(
        'fixed top-0 inset-x-0 z-50 transition-all duration-500 h-16 flex items-center px-4 sm:px-6 lg:px-8',
        scrolled ? 'glass-strong shadow-glow-sm border-b border-azure-400/10' : 'bg-transparent'
      )}>
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-azure-500 to-electric-600 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-all duration-300">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#020817] animate-pulse" />
            </div>
            <div className="hidden sm:block">
              <p className="font-display font-bold text-sm text-white leading-none">AI Complaint Portal</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Andhra Pradesh Police</p>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {LINKS.map(({ to, label, icon: Icon }) => {
              const active = pathname === to
              return (
                <Link key={to} to={to} className={clsx(
                  'relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                  active ? 'text-azure-400 bg-azure-400/10' : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}>
                  <Icon className="w-4 h-4" />
                  {label}
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl border border-azure-400/30"
                      transition={{ type: 'spring', bounce: .2, duration: .4 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* CTA + hamburger */}
          <div className="flex items-center gap-2">
            <Link to="/chat"
              className="hidden sm:flex btn-primary items-center gap-2 px-5 py-2.5 rounded-xl text-sm text-white shadow-glow-sm hover:shadow-glow">
              <Zap className="w-4 h-4 relative z-10" />
              <span className="relative z-10">File Now</span>
            </Link>
            <button
              onClick={() => setMobileOpen(p => !p)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-16 inset-x-0 z-40 glass-strong border-b border-azure-400/10 md:hidden overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {LINKS.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} className={clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition',
                  pathname === to
                    ? 'text-azure-400 bg-azure-400/10 border border-azure-400/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}>
                  <Icon className="w-4 h-4" />{label}
                </Link>
              ))}
              <Link to="/chat"
                className="btn-primary flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm text-white mt-2">
                <Zap className="w-4 h-4 relative z-10" />
                <span className="relative z-10">File a Complaint Now</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-16" /> {/* spacer */}
    </>
  )
}
