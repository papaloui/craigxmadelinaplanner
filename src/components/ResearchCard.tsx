import React, { useMemo, useState } from 'react'

export function ResearchCard({ items }: { items: any[] }) {
  const [ownerFilter, setOwnerFilter] = useState<string>('')
  const getOwnerBadge = (owner: string) => {
    switch(owner) {
      case 'CRAIG': return 'bg-orange-100 text-orange-800'
      case 'MADALINA': return 'bg-pink-100 text-pink-800'
      case 'BOTH': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filtered = useMemo(() => {
    if (!ownerFilter) return items
    return items.filter(i => i.owner === ownerFilter)
  }, [items, ownerFilter])

  return (
    <div className="card bg-violet-50 border-l-4 border-violet-400">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-violet-900 text-lg">Research</h3>
        <select value={ownerFilter} onChange={e=>setOwnerFilter(e.target.value)} className="border border-violet-200 rounded px-2 py-1 text-sm bg-white text-slate-700 hover:border-violet-300">
          <option value="">All</option>
          <option value="CRAIG">Craig</option>
          <option value="MADALINA">Madalina</option>
          <option value="BOTH">Both</option>
        </select>
      </div>
      <div className="space-y-2 max-h-48 overflow-auto">
        {filtered.slice(0, 50).map((r) => (
          <div key={r.id} className="text-sm hover:bg-violet-100 p-2 rounded transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="font-semibold text-violet-900">{r.title}</div>
                {r.nextStep && <div className="text-xs text-violet-700 mt-1">{r.nextStep}</div>}
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded whitespace-nowrap ${getOwnerBadge(r.owner)}`}>
                {r.owner}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
