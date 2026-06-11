import { useState, useEffect } from 'react'
import IndexPanel from './components/IndexPanel'
import ChatPanel from './components/ChatPanel'
import WeightChart from './components/WeightChart'
import { api } from './api'

function Toast({ msg }) {
  if (!msg) return null
  const color = msg.type === 'error' ? 'border-accent2 text-accent2' : 'border-green text-green'
  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 font-mono text-[12px] px-5 py-2.5 bg-surface2 border rounded-lg animate-fade-up ${color}`}>
      {msg.text}
    </div>
  )
}

export default function App() {
  const [serverOnline, setServerOnline] = useState(null)
  const [toast, setToast] = useState(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  function showToast(text, type = 'success') {
    setToast({ text, type })
    setTimeout(() => setToast(null), 2800)
  }

  function triggerRefresh() {
    setRefreshTrigger(n => n + 1)
  }

  useEffect(() => {
    async function check() {
      const ok = await api.ping()
      setServerOnline(ok)
    }
    check()
    const t = setInterval(check, 10000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="h-screen flex flex-col overflow-hidden grid-bg">
      <div className="fixed w-[600px] h-[600px] rounded-full pointer-events-none z-0"
        style={{ background: 'rgba(124,109,250,0.07)', filter: 'blur(120px)', top: -200, left: -100 }} />
      <div className="fixed w-[600px] h-[600px] rounded-full pointer-events-none z-0"
        style={{ background: 'rgba(109,250,170,0.04)', filter: 'blur(120px)', bottom: -200, right: -100 }} />

      <header className="relative z-10 flex items-center justify-between px-8 py-4 border-b border-border bg-bg/80 backdrop-blur-sm flex-shrink-0">
        <div className="text-xl font-extrabold tracking-tight">
          Mem<span className="text-accent">RAG</span>
        </div>
        <div className="flex items-center gap-3">
          {serverOnline === null ? (
            <span className="font-mono text-[11px] px-3 py-1 rounded-full border border-border text-muted">connecting...</span>
          ) : serverOnline ? (
            <span className="font-mono text-[11px] px-3 py-1 rounded-full border border-green/40 text-green bg-green/5">● server online</span>
          ) : (
            <span className="font-mono text-[11px] px-3 py-1 rounded-full border border-accent2/40 text-accent2 bg-accent2/5">✕ server offline — run npm start</span>
          )}
          <span className="font-mono text-[11px] px-3 py-1 rounded-full border border-accent/30 text-accent bg-accent/5">living knowledge base</span>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        <div className="w-[360px] flex-shrink-0 flex flex-col overflow-hidden border-r border-border">
          <div className="flex-1 overflow-hidden flex flex-col">
            <IndexPanel onIndexed={triggerRefresh} onToast={showToast} />
          </div>
          <WeightChart refreshTrigger={refreshTrigger} />
        </div>
        <div className="flex-1 overflow-hidden">
          <ChatPanel userId="user-1" onFeedback={triggerRefresh} />
        </div>
      </div>

      <Toast msg={toast} />
    </div>
  )
}
