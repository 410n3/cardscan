'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { CapturePanel } from '@/components/CapturePanel'
import { ExtractedForm } from '@/components/ExtractedForm'
import { CardTable } from '@/components/CardTable'
import { SheetExport } from '@/components/SheetExport'
import { Card } from '@/lib/types'

export default function ScanPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [cards, setCards] = useState<Card[]>([])
  const [currentCard, setCurrentCard] = useState<Card | null>(null)
  const [previewBase64, setPreviewBase64] = useState<string | null>(null)
  const [isExtracting, setIsExtracting] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)

  useEffect(() => {
    if (status !== 'loading' && !session) router.push('/')
  }, [session, status, router])

  if (status === 'loading' || !session) return null

  async function handleImage(base64: string) {
    setPreviewBase64(base64)
    setCurrentCard(null)
    setExtractError(null)
    setIsExtracting(true)

    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64 }),
      })
      const json = await res.json()
      if (!res.ok) {
        setExtractError(json.error ?? 'Extraction failed')
      } else {
        setCurrentCard(json.card)
      }
    } catch {
      setExtractError('Network error — please try again')
    } finally {
      setIsExtracting(false)
    }
  }

  function handleAdd(card: Card) {
    setCards(prev => [...prev, card])
    setCurrentCard(null)
    setPreviewBase64(null)
  }

  function handleRescan() {
    setCurrentCard(null)
    setPreviewBase64(null)
    setExtractError(null)
  }

  function handleRemove(index: number) {
    setCards(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <span className="font-bold text-gray-900 text-lg">📇 CardScan</span>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span>{session.user?.email}</span>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="hover:text-gray-700">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 flex flex-col gap-6">
        {extractError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex justify-between items-center">
            {extractError}
            <button onClick={() => setExtractError(null)} className="ml-4 text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CapturePanel onImage={handleImage} isLoading={isExtracting} />
          <ExtractedForm
            card={currentCard}
            previewBase64={previewBase64}
            onAdd={handleAdd}
            onRescan={handleRescan}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-semibold text-gray-800">
              Scanned Cards ({cards.length})
            </h2>
            <SheetExport cards={cards} />
          </div>
          <CardTable cards={cards} onRemove={handleRemove} />
        </div>
      </main>
    </div>
  )
}
