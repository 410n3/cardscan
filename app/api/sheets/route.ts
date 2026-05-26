import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { appendCardsToSheet } from '@/lib/sheets'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)

  if (!body?.sheetId || !Array.isArray(body.cards) || body.cards.length === 0) {
    return NextResponse.json({ error: 'sheetId and cards are required' }, { status: 400 })
  }

  const result = await appendCardsToSheet({
    sheetId: body.sheetId,
    cards: body.cards,
    accessToken: session.accessToken,
  })

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 422 })
  }

  return NextResponse.json({ success: true })
}
