import { useState, useRef, useEffect } from 'react'
import { Send, Zap, ThumbsUp, ThumbsDown } from 'lucide-react'
import { api } from '../api'

function TypingBubble() {
  return (
    <div className="flex gap-1.5 items-center px-4 py-3 bg-surface2 border border-border rounded-xl rounded-bl-sm w-fit">
      <div className="w-1.5 h-1.5 rounded-full bg-accent dot-1" />
      <div className="w-1.5 h-1.5 rounded-full bg-accent dot-2" />
      <div className="w-1.5 h-1.5 rounded-full bg-accent dot-3" />
    </div>
  )
}

function Message({ msg, onFeedback }) {
  const [voted, setVoted] = useState(false)

  function handleFeedback(helpful) {
    if (voted) return
    setVoted(true)
    onFeedback(msg, helpful)
  }

  if (msg.role === 'user') {
    return (
      <div className="flex justify-end animate-fade-up">
        <div className="max-w-[72%] bg-accent text-white px-4 py-3 rounded-xl rounded-br-sm text-sm leading-relaxed">
          {msg.text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-2 animate-fade-up">
      {/* Memory tag */}
      {msg.fromMemory && (
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-green border border-green/30 rounded px-2 py-0.5 bg-green/5">
          <Zap size={9} /> from episodic memory
        </div>
      )}

      {/* Bubble */}
      <div className={`max-w-[72%] px-4 py-3 rounded-xl rounded-bl-sm text-sm leading-relaxed border ${
        msg.fromMemory
          ? 'bg-green/5 border-green/20 text-[#e8e8f0]'
          : 'bg-surface2 border-border text-[#e8e8f0]'
      }`}>
        {msg.text}
      </div>

      {/* Sources */}
      {msg.sources?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {msg.sources.map((s, i) => (
            <span key={i} className="font-mono text-[10px] px-2 py-0.5 border border-border rounded bg-surface text-muted">
              {s.source}
              <span className="text-accent ml-1">{(s.score * 100).toFixed(0)}%</span>
            </span>
          ))}
        </div>
      )}

      {/* Feedback */}
      {!msg.fromMemory && (
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-muted">helpful?</span>
          <button
            onClick={() => handleFeedback(true)}
            disabled={voted}
            className={`p-1.5 rounded border transition-all ${voted ? 'opacity-30 cursor-not-allowed border-border' : 'border-border hover:border-green hover:text-green hover:scale-110'}`}
          >
            <ThumbsUp size={11} />
          </button>
          <button
            onClick={() => handleFeedback(false)}
            disabled={voted}
            className={`p-1.5 rounded border transition-all ${voted ? 'opacity-30 cursor-not-allowed border-border' : 'border-border hover:border-accent2 hover:text-accent2 hover:scale-110'}`}
          >
            <ThumbsDown size={11} />
          </button>
        </div>
      )}
    </div>
  )
}

export default function ChatPanel({ onFeedback, userId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage() {
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    resetTextarea()

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: q }])
    setLoading(true)

    try {
      const data = await api.ask(q, userId)
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'bot',
        text: data.answer || data.error,
        sources: data.sources || [],
        fromMemory: data.fromMemory || false,
        rawData: data,
        question: q,
      }])
      onFeedback() // trigger stats refresh
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'bot',
        text: '⚠ Could not reach server. Is it running on port 3000?',
        sources: [],
      }])
    } finally {
      setLoading(false)
    }
  }

  async function handleFeedback(msg, helpful) {
    const chunkIds = (msg.sources || []).map(s => s.id)
    await api.feedback(chunkIds, helpful, msg.question, msg.text, msg.sources)
    onFeedback()
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function resetTextarea() {
    if (textRef.current) {
      textRef.current.style.height = 'auto'
    }
  }

  function autoResize(e) {
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
    setInput(e.target.value)
  }

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="px-7 py-5 border-b border-border flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-muted mb-1">Ask Anything</p>
          <p className="text-sm text-muted">Questions answered from your knowledge base</p>
        </div>
        <button
          onClick={() => setMessages([])}
          className="text-[12px] font-mono text-muted border border-border rounded-md px-3 py-1.5 hover:text-[#e8e8f0] hover:border-[#6b6b88] transition-colors"
        >
          clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-7 py-6 flex flex-col gap-5">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center mt-24">
            <div className="text-4xl opacity-20">◈</div>
            <p className="text-base font-semibold text-[#e8e8f0] opacity-40">No questions yet</p>
            <p className="text-sm text-muted max-w-xs leading-relaxed">
              Index a document on the left, then ask anything about it here.
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <Message key={msg.id} msg={msg} onFeedback={handleFeedback} />
          ))
        )}
        {loading && (
          <div className="flex justify-start animate-fade-up">
            <TypingBubble />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-7 pb-6 pt-4 border-t border-border flex gap-3 items-end">
        <textarea
          ref={textRef}
          value={input}
          onChange={autoResize}
          onKeyDown={handleKey}
          placeholder="Ask anything about your knowledge base... (Enter to send)"
          rows={1}
          className="flex-1 bg-surface border border-border rounded-xl text-[#e8e8f0] font-sans text-sm px-4 py-3 outline-none focus:border-accent transition-colors resize-none leading-relaxed max-h-28"
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="w-11 h-11 rounded-xl bg-accent hover:bg-[#9185fb] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all hover:-translate-y-px flex-shrink-0"
        >
          <Send size={15} className="text-white" />
        </button>
      </div>
    </div>
  )
}
