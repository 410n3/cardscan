'use client'

import { useState, useEffect } from 'react'
import { Card, LeadType, Importance, LEAD_TYPE_OPTIONS, IMPORTANCE_OPTIONS } from '@/lib/types'

interface ExtractedFormProps {
  card: Card | null
  previewBase64: string | null
  onAdd: (card: Card) => void
  onRescan: () => void
  onScanBack?: () => void
  scanPhase?: 'front' | 'back'
}

type TextField = 'company' | 'name' | 'phone' | 'email' | 'website' | 'address'

const FIELD_LABELS: { key: TextField; label: string }[] = [
  { key: 'company', label: 'Company' },
  { key: 'name', label: 'Person Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: 'Website' },
  { key: 'address', label: 'Address' },
]

const EMPTY_CARD: Card = {
  company: '', name: '', phone: '', email: '', website: '', address: '',
  leadType: 'End Customer', importance: 'Medium',
}

export function ExtractedForm({ card, previewBase64, onAdd, onRescan, onScanBack, scanPhase }: ExtractedFormProps) {
  const [fields, setFields] = useState<Card>(EMPTY_CARD)

  useEffect(() => {
    if (card) setFields(card)
  }, [card])

  function handleChange(key: TextField, value: string): void
  function handleChange(key: 'leadType', value: LeadType): void
  function handleChange(key: 'leadTypeOther', value: string): void
  function handleChange(key: 'importance', value: Importance): void
  function handleChange(key: keyof Card, value: string) {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  const isVerified = !!(fields.name || fields.company)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-4">
      {previewBase64 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Card Preview</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/jpeg;base64,${previewBase64}`}
            alt="Business card preview"
            className="rounded-lg max-h-28 object-contain border border-gray-100"
          />
          {isVerified && (
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full w-fit">
              ✓ AI Verified
            </span>
          )}
        </div>
      )}

      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Extracted Data — edit if needed</p>
        <div className="flex flex-col gap-2">
          {FIELD_LABELS.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-2">
              <label className="text-xs text-gray-500 w-20 sm:w-24 shrink-0">{label}</label>
              <input
                type="text"
                value={fields[key]}
                onChange={e => handleChange(key, e.target.value)}
                placeholder={`Enter ${label.toLowerCase()}`}
                className={`flex-1 text-sm border rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-400
                  ${!fields[key] && card ? 'bg-yellow-50 border-yellow-300' : 'border-gray-200'}`}
              />
            </div>
          ))}
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 w-20 sm:w-24 shrink-0">Lead Type</label>
            <select
              value={fields.leadType}
              onChange={e => handleChange('leadType', e.target.value as LeadType)}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-400"
            >
              {LEAD_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
          {fields.leadType === 'Others' && (
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 w-20 sm:w-24 shrink-0">Specify</label>
              <input
                type="text"
                value={fields.leadTypeOther ?? ''}
                onChange={e => handleChange('leadTypeOther', e.target.value)}
                placeholder="Type the lead type"
                className="flex-1 text-sm text-black border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 w-20 sm:w-24 shrink-0">Importance</label>
            <select
              value={fields.importance}
              onChange={e => handleChange('importance', e.target.value as Importance)}
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-400"
            >
              {IMPORTANCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={() => { onAdd(fields); setFields(EMPTY_CARD) }}
          disabled={!card}
          className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 disabled:opacity-40"
        >
          Add to List →
        </button>
        {card && scanPhase === 'front' && onScanBack && (
          <button
            onClick={onScanBack}
            className="py-2 px-4 bg-sky-500 text-white rounded-lg text-sm font-semibold hover:bg-sky-600"
          >
            Scan Back ↩
          </button>
        )}
        {previewBase64 && (
          <button
            onClick={onRescan}
            className="py-2 px-4 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
          >
            Re-scan
          </button>
        )}
      </div>
    </div>
  )
}
