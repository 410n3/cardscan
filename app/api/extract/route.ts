import { NextRequest, NextResponse } from 'next/server'
import { extractCardFromImage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)

  if (!body?.image) {
    return NextResponse.json({ error: 'image is required' }, { status: 400 })
  }

  if (typeof body.image !== 'string' || body.image.length > 5_000_000) {
    return NextResponse.json({ error: 'Image too large or invalid' }, { status: 413 })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 })
  }

  const result = await extractCardFromImage(body.image, apiKey)

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 422 })
  }

  return NextResponse.json({ card: result.card })
}
