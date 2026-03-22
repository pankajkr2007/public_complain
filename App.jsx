import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar        from '@/components/ui/Navbar'
import HomePage      from '@/pages/HomePage'
import ChatPage      from '@/pages/ChatPage'
import DashboardPage from '@/pages/DashboardPage'
import { ComplaintProvider } from '@/context/ComplaintContext'

const variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: .42, ease: [.16, 1, .3, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: .2 } },
}

export default function App() {
  const location = useLocation()
  return (
    <ComplaintProvider>
      <div className="min-h-screen bg-[#020817] text-slate-200 font-body">
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Routes location={location}>
              <Route path="/"          element={<HomePage />} />
              <Route path="/chat"      element={<ChatPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="*"          element={<HomePage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>
    </ComplaintProvider>
  )
}
