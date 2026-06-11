import { useState } from 'react'
import { FileText, Loader2, Zap } from 'lucide-react'
import { api } from '../api'

export default function IndexPanel({ onIndexed, onToast }) {
  const [text, setText]     = useState('')
  const [source, setSource] = useState('my-doc')
  const [userId, setUserId] = useState('user-1')
  const [loading, setLoading] = useState(false)

  async function handleIndex() {
    if (!text.trim()) return onToast('Paste some text first', 'error')
    setLoading(true)
    try {
      const data = await api.index(text.trim(), source || 'unknown')
      onToast(data.message || 'Indexed!', 'success')
      setText('')
      onIndexed()
    } catch {
      onToast('Server offline — run npm start', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-surface border-r border-border">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-muted mb-1">Knowledge Base</p>
        <p className="text-sm text-[#e8e8f0]">Feed documents. The system learns from feedback.</p>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
        <div>
          <label className="block text-[11px] font-mono text-muted mb-1.5">source name</label>
          <input
            value={source}
            onChange={e => setSource(e.target.value)}
            placeholder="e.g. auth-docs, payments, readme"
            className="w-full bg-bg border border-border rounded-lg text-[#e8e8f0] font-mono text-xs px-3 py-2.5 outline-none focus:border-accent transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono text-muted mb-1.5">document text</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste any text — codebase docs, team wikis, SOPs, README files..."
            rows={8}
            className="w-full bg-bg border border-border rounded-lg text-[#e8e8f0] font-mono text-xs px-3 py-2.5 outline-none focus:border-accent transition-colors resize-none leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono text-muted mb-1.5">user id (session memory)</label>
          <input
            value={userId}
            onChange={e => setUserId(e.target.value)}
            placeholder="your-name"
            className="w-full bg-bg border border-border rounded-lg text-[#e8e8f0] font-mono text-xs px-3 py-2.5 outline-none focus:border-accent transition-colors"
          />
        </div>

        <button
          onClick={handleIndex}
          disabled={loading}
          className="flex items-center justify-center gap-2 w-full bg-accent hover:bg-[#9185fb] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 rounded-lg transition-all hover:-translate-y-px active:translate-y-0"
        >
          {loading
            ? <><Loader2 size={14} className="animate-spin" /> Indexing...</>
            : <><FileText size={14} /> Index Document</>
          }
        </button>

        {/* Pipeline hint */}
        <div className="font-mono text-[11px] text-muted leading-7">
          <div>↳ text split into chunks</div>
          <div>↳ each chunk embedded <span className="text-accent">(Jina)</span></div>
          <div>↳ vectors stored in <span className="text-accent">(Qdrant)</span></div>
        </div>
      </div>
    </div>
  )
}
