'use client'

import { useRef, useState } from 'react'

interface CapturePanelProps {
  onImage: (base64: string) => void
  isLoading: boolean
}

export function CapturePanel({ onImage, isLoading }: CapturePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        resolve(result.split(',')[1])
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) return
    const base64 = await fileToBase64(file)
    onImage(base64)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  async function startCamera() {
    try {
      setCameraActive(true)
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch {
      setCameraActive(false)
    }
  }

  function captureFrame() {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')!.drawImage(video, 0, 0)
    const base64 = canvas.toDataURL('image/jpeg').split(',')[1]
    const stream = video.srcObject as MediaStream
    stream?.getTracks().forEach(t => t.stop())
    setCameraActive(false)
    onImage(base64)
  }

  return (
    <div className="flex flex-col gap-3">
      {!cameraActive ? (
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center gap-3 transition-colors
            ${isDragging ? 'border-purple-500 bg-purple-50' : 'border-gray-300 bg-white'}`}
        >
          <span className="text-4xl">📷</span>
          <p className="font-semibold text-gray-700">Drop a card image here or</p>
          <div className="flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50"
              disabled={isLoading}
            >
              Upload Photo
            </button>
            <button
              onClick={startCamera}
              className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm hover:bg-sky-600 disabled:opacity-50"
              disabled={isLoading}
            >
              Use Camera
            </button>
          </div>
          <p className="text-xs text-gray-400">JPG, PNG supported</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 bg-white rounded-xl p-4 border border-gray-200">
          <video ref={videoRef} autoPlay playsInline className="rounded-lg w-full max-h-48 object-cover" />
          <button
            onClick={captureFrame}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700"
          >
            Capture Card
          </button>
        </div>
      )}
      {isLoading && (
        <p className="text-center text-sm text-purple-600 animate-pulse">Extracting card data...</p>
      )}
    </div>
  )
}
