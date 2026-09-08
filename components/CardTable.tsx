'use client'

import { Card, LeadType, Importance, LEAD_TYPE_OPTIONS, IMPORTANCE_OPTIONS } from '@/lib/types'

interface CardTableProps {
  cards: Card[]
  onRemove: (index: number) => void
  onUpdate: (index: number, patch: Partial<Card>) => void
}

const COLUMNS: { key: keyof Card; label: string }[] = [
  { key: 'company', label: 'Company' },
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: 'Website' },
  { key: 'address', label: 'Address' },
]

const LEAD_BADGE: Record<LeadType, string> = {
  'End Customer': 'bg-blue-50 text-blue-600',
  'Distributor': 'bg-emerald-50 text-emerald-700',
  'Consultants': 'bg-amber-50 text-amber-700',
  'System Integrators': 'bg-purple-50 text-purple-700',
  'Projects': 'bg-sky-50 text-sky-700',
  'Others': 'bg-gray-100 text-gray-500',
}

const IMPORTANCE_BADGE: Record<Importance, string> = {
  Low: 'bg-gray-100 text-gray-500',
  Medium: 'bg-amber-50 text-amber-700',
  High: 'bg-purple-50 text-purple-700',
}

export function CardTable({ cards, onRemove, onUpdate }: CardTableProps) {
  if (cards.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-6">
        No cards yet — scan one above to get started.
      </p>
    )
  }

  return (
    <>
      {/* Mobile: stacked cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {cards.map((card, i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-3 bg-white flex flex-col gap-1.5">
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="font-semibold text-gray-800 text-sm">{card.name || <span className="text-gray-300">—</span>}</p>
                <p className="text-xs text-gray-500">{card.company || <span className="text-gray-300">—</span>}</p>
              </div>
              <button
                onClick={() => onRemove(i)}
                className="text-red-400 hover:text-red-600 text-xs shrink-0 mt-0.5"
              >
                ✕ Remove
              </button>
            </div>
            {card.phone   && <p className="text-xs text-gray-600">📞 {card.phone}</p>}
            {card.email   && <p className="text-xs text-gray-600">✉ {card.email}</p>}
            {card.website && <p className="text-xs text-gray-600">🌐 {card.website}</p>}
            {card.address && <p className="text-xs text-gray-600">📍 {card.address}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <select
                value={card.leadType}
                onChange={e => onUpdate(i, { leadType: e.target.value as LeadType })}
                className={`text-xs rounded-full px-2 py-1 border-0 outline-none ${LEAD_BADGE[card.leadType]}`}
              >
                {LEAD_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              {card.leadType === 'Others' && (
                <input
                  type="text"
                  value={card.leadTypeOther ?? ''}
                  onChange={e => onUpdate(i, { leadTypeOther: e.target.value })}
                  placeholder="Type lead type"
                  className="text-xs text-black border border-gray-200 rounded-full px-2 py-1 outline-none focus:ring-2 focus:ring-purple-400"
                />
              )}
              <select
                value={card.importance}
                onChange={e => onUpdate(i, { importance: e.target.value as Importance })}
                className={`text-xs rounded-full px-2 py-1 border-0 outline-none ${IMPORTANCE_BADGE[card.importance]}`}
              >
                {IMPORTANCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              {COLUMNS.map(c => (
                <th key={c.key} className="px-3 py-2 text-left">{c.label}</th>
              ))}
              <th className="px-3 py-2 text-left">Lead Type</th>
              <th className="px-3 py-2 text-left">Importance</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {cards.map((card, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                {COLUMNS.map(c => (
                  <td key={c.key} className="px-3 py-2 text-gray-700 max-w-[160px] truncate">
                    {card[c.key] || <span className="text-gray-300">—</span>}
                  </td>
                ))}
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <select
                      value={card.leadType}
                      onChange={e => onUpdate(i, { leadType: e.target.value as LeadType })}
                      className={`text-xs rounded-full px-2 py-1 border-0 outline-none ${LEAD_BADGE[card.leadType]}`}
                    >
                      {LEAD_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    {card.leadType === 'Others' && (
                      <input
                        type="text"
                        value={card.leadTypeOther ?? ''}
                        onChange={e => onUpdate(i, { leadTypeOther: e.target.value })}
                        placeholder="Type lead type"
                        className="text-xs text-black border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    )}
                  </div>
                </td>
                <td className="px-3 py-2">
                  <select
                    value={card.importance}
                    onChange={e => onUpdate(i, { importance: e.target.value as Importance })}
                    className={`text-xs rounded-full px-2 py-1 border-0 outline-none ${IMPORTANCE_BADGE[card.importance]}`}
                  >
                    {IMPORTANCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <button
                    onClick={() => onRemove(i)}
                    className="text-red-400 hover:text-red-600 text-xs"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
