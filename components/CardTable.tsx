'use client'

import { Card } from '@/lib/types'

interface CardTableProps {
  cards: Card[]
  onRemove: (index: number) => void
}

const COLUMNS: { key: keyof Card; label: string }[] = [
  { key: 'company', label: 'Company' },
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: 'Website' },
  { key: 'address', label: 'Address' },
]

export function CardTable({ cards, onRemove }: CardTableProps) {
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
