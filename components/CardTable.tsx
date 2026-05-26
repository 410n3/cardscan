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
    <div className="overflow-x-auto rounded-xl border border-gray-200">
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
  )
}
