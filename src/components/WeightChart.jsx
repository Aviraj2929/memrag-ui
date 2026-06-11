import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api } from '../api'

export default function WeightChart({ refreshTrigger }) {
  const [chunks, setChunks] = useState([])
  const [spinning, setSpinning] = useState(false)

  async function load() {
    setSpinning(true)
    try {
      const data = await api.stats()
      if (data.chunks) {
        const sorted = [...data.chunks].sort((a, b) => (b.weight || 1) - (a.weight || 1))
        setChunks(sorted.slice(0, 8))
      }
    } catch {}
    setSpinning(false)
  }

  useEffect(() => { load() }, [refreshTrigger])

  function weightColor(w) {
    if (w > 1.3) return { bar: '#6dfaaa', badge: 'bg-green/10 text-green border-green/30' }
    if (w < 0.8) return { bar: '#fa6d6d', badge: 'bg-accent2/10 text-accent2 border-accent2/30' }
    return { bar: '#7c6dfa', badge: 'bg-accent/10 text-accent border-accent/30' }
  }

  function pct(w) {
    return Math.max(4, ((( w || 1) - 0.3) / 1.7) * 100).toFixed(0)
  }

  return (
    <div className="border-t border-border px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-muted">Chunk Weights</p>
        <button
          onClick={load}
          className="text-accent hover:text-[#9185fb] transition-colors"
        >
          <RefreshCw size={12} className={spinning ? 'animate-spin' : ''} />
        </button>
      </div>

      {chunks.length === 0 ? (
        <p className="text-[11px] font-mono text-muted">index a document to see weights...</p>
      ) : (
        <div className="flex flex-col gap-2 max-h-44 overflow-y-auto">
          {chunks.map((c, i) => {
            const { bar, badge } = weightColor(c.weight || 1)
            return (
              <div key={i} className="bg-bg border border-border rounded-md px-3 py-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[10px] text-accent truncate max-w-[120px]">{c.source || 'unknown'}</span>
                  <span className={`font-mono text-[10px] font-medium px-1.5 py-0.5 rounded border ${badge}`}>
                    {(c.weight || 1).toFixed(2)}
                  </span>
                </div>
                <div className="h-1 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct(c.weight)}%`, background: bar }}
                  />
                </div>
                <p className="font-mono text-[10px] text-muted mt-1 truncate">{c.preview}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
