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
  const [autoAdd, setAutoAdd] = useState(false)
  const [flashName, setFlashName] = useState<string | null>(null)
  const [scanPhase, setScanPhase] = useState<'front' | 'back'>('front')
  const [frontCard, setFrontCard] = useState<Card | null>(null)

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
        if (scanPhase === 'back') { setScanPhase('front'); setFrontCard(null) }
      } else {
        const scanned = json.card
        const rawMerged: Card = scanPhase === 'back' && frontCard
          ? {
              company: frontCard.company || scanned.company,
              name: frontCard.name || scanned.name,
              phone: frontCard.phone || scanned.phone,
              email: frontCard.email || scanned.email,
              website: frontCard.website || scanned.website,
              address: frontCard.address || scanned.address,
              leadStatus: frontCard.leadStatus,
              importance: frontCard.importance,
            }
          : scanned
        const merged: Card = {
          ...rawMerged,
          phone: rawMerged.phone.startsWith('+') ? `(+)${rawMerged.phone.slice(1)}` : rawMerged.phone,
        }
        setScanPhase('front')
        setFrontCard(null)
        const allFilled = Object.values(merged).every((v) => String(v).trim() !== '')
        if (autoAdd && allFilled) {
          setCards(prev => [...prev, merged])
          setFlashName(merged.name || merged.company || 'Card')
          setTimeout(() => setFlashName(null), 2000)
          setPreviewBase64(null)
        } else {
          setCurrentCard(merged)
        }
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
    setScanPhase('front')
    setFrontCard(null)
  }

  function handleScanBack() {
    setFrontCard(currentCard)
    setScanPhase('back')
    setCurrentCard(null)
    setPreviewBase64(null)
    setExtractError(null)
  }

  function handleRemove(index: number) {
    setCards(prev => prev.filter((_, i) => i !== index))
  }

  function handleUpdate(index: number, patch: Partial<Card>) {
    setCards(prev => prev.map((c, i) => (i === index ? { ...c, ...patch } : c)))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <span className="font-bold text-gray-900 text-lg shrink-0">📇 CardScan</span>
        <div className="flex items-center gap-3 text-sm text-gray-500 min-w-0">
          <span className="truncate hidden sm:block">{session.user?.email}</span>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="hover:text-gray-700 shrink-0">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-3 sm:p-6 flex flex-col gap-4 sm:gap-6">
        {flashName && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 flex items-center gap-2 animate-pulse">
            <span className="text-green-500 font-bold">✓</span> <strong>{flashName}</strong> added automatically — ready to scan next card
          </div>
        )}

        {extractError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex justify-between items-center">
            {extractError}
            <button onClick={() => setExtractError(null)} className="ml-4 text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-400 uppercase tracking-wide shrink-0">Scan Mode</p>
          <button
            onClick={() => setAutoAdd(prev => !prev)}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              autoAdd
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${autoAdd ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
            {autoAdd ? 'Auto Add ON' : 'Auto Add OFF'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            {scanPhase === 'back' && (
              <div className="bg-sky-50 border border-sky-200 text-sky-700 text-sm rounded-xl px-4 py-2 flex items-center gap-2">
                <span className="text-sky-500 font-bold">↩</span> Now scan or upload the <strong>back</strong> of the card
              </div>
            )}
            <CapturePanel onImage={handleImage} isLoading={isExtracting} />
          </div>
          <ExtractedForm
            card={currentCard}
            previewBase64={previewBase64}
            onAdd={handleAdd}
            onRescan={handleRescan}
            onScanBack={handleScanBack}
            scanPhase={scanPhase}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="font-semibold text-gray-800">
              Scanned Cards ({cards.length})
            </h2>
            <SheetExport cards={cards} />
          </div>
          <CardTable cards={cards} onRemove={handleRemove} onUpdate={handleUpdate} />
        </div>
      </main>

      <footer className="text-center text-xs text-gray-400 py-6">
        Built by{' '}
        <a
          href="https://www.linkedin.com/in/maneesh-radhakrishnan/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-500 hover:text-purple-700 font-medium"
        >
          Maneesh Radhakrishnan
        </a>
        {' '}· MIT License
      </footer>
    </div>
  )
}
