'use client'

import { useState } from 'react'
import { Card, leadTypeLabel } from '@/lib/types'
import { parseSheetId } from '@/lib/parse-sheet-url'

interface SheetExportProps {
  cards: Card[]
}

const CSV_HEADERS = ['Company', 'Name', 'Phone', 'Email', 'Website', 'Address', 'Lead Type', 'Importance']

function cardsToCSV(cards: Card[]): string {
  const rows = cards.map(c =>
    [c.company, c.name, c.phone, c.email, c.website, c.address, leadTypeLabel(c), c.importance]
      .map(v => `"${v.replace(/"/g, '""')}"`)
      .join(',')
  )
  return [CSV_HEADERS.join(','), ...rows].join('\n')
}

export function SheetExport({ cards }: SheetExportProps) {
  const [sheetUrl, setSheetUrl] = useState('')
  const [urlError, setUrlError] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  function downloadCSV() {
    const csv = cardsToCSV(cards)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `business-cards-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function addToSheet() {
    setUrlError('')
    setErrorMsg('')
    const sheetId = parseSheetId(sheetUrl)
    if (!sheetId) {
      setUrlError('Invalid Google Sheets URL')
      return
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetId, cards }),
      })
      const json = await res.json()
      if (!res.ok) {
        setStatus('error')
        setErrorMsg(json.error ?? 'Failed to write to sheet')
      } else {
        setStatus('success')
        setTimeout(() => setStatus('idle'), 3000)
      }
    } catch {
      setStatus('error')
      setErrorMsg('Network error — try again')
    }
  }

  return (
    <div className="flex flex-col gap-2 w-full sm:w-auto">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-start">
        <button
          onClick={downloadCSV}
          disabled={cards.length === 0}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 w-full sm:w-auto"
        >
          ⬇ Export CSV
        </button>

        <div className="flex flex-col gap-1 flex-1">
          <div className="flex gap-2">
            <div className="flex flex-col flex-1">
              <input
                type="text"
                value={sheetUrl}
                onChange={e => { setSheetUrl(e.target.value); setUrlError('') }}
                placeholder="Paste Google Sheet URL..."
                className={`text-sm border rounded-lg px-3 py-2 w-full outline-none focus:ring-2 focus:ring-green-400
                  ${urlError ? 'border-red-400' : 'border-gray-300'}`}
              />
              {urlError && <p className="text-xs text-red-500 mt-0.5">{urlError}</p>}
            </div>
            <button
              onClick={addToSheet}
              disabled={cards.length === 0 || status === 'loading'}
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-40 shrink-0"
            >
              {status === 'loading' ? 'Adding...' : 'Add to Sheet'}
            </button>
          </div>
          {status === 'success' && <p className="text-xs text-green-600">✓ Added to sheet</p>}
          {status === 'error' && <p className="text-xs text-red-500">{errorMsg}</p>}
        </div>
      </div>
    </div>
  )
}
