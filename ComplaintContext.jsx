import { createContext, useContext, useState, useCallback } from 'react'

const Ctx = createContext(null)

export function ComplaintProvider({ children }) {
  const [complaints,        setComplaints]        = useState([])
  const [currentComplaint,  setCurrentComplaint]  = useState(null)
  const [chatMessages,      setChatMessages]      = useState([])
  const [chatHistory,       setChatHistory]       = useState([])
  const [loading,           setLoading]           = useState(false)

  const addChatMessage = useCallback(msg => {
    setChatMessages(prev => [...prev, {
      ...msg,
      id:   `${Date.now()}-${Math.random()}`,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    }])
  }, [])

  const storeComplaint = useCallback(c => {
    setCurrentComplaint(c)
    setComplaints(prev => [c, ...prev.filter(x => x.id !== c.id)])
  }, [])

  const resetChat = useCallback(() => {
    setChatMessages([])
    setChatHistory([])
    setCurrentComplaint(null)
  }, [])

  return (
    <Ctx.Provider value={{
      complaints, currentComplaint, setCurrentComplaint,
      chatMessages, chatHistory, setChatHistory,
      loading, setLoading,
      addChatMessage, storeComplaint, resetChat,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useComplaint = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useComplaint must be inside ComplaintProvider')
  return ctx
}
