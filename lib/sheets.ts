import { google } from 'googleapis'
import { Card, SheetsResponse, leadTypeLabel } from '@/lib/types'

const HEADERS = ['Company', 'Name', 'Phone', 'Email', 'Website', 'Address', 'Lead Type', 'Importance']

function cardToRow(card: Card): string[] {
  return [card.company, card.name, card.phone, card.email, card.website, card.address, leadTypeLabel(card), card.importance]
}

export async function appendCardsToSheet({
  sheetId,
  cards,
  accessToken,
}: {
  sheetId: string
  cards: Card[]
  accessToken: string
}): Promise<SheetsResponse> {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })

  const sheets = google.sheets({ version: 'v4', auth })

  try {
    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'A1',
    })
    const isEmpty = !existing.data.values || existing.data.values.length === 0

    const rows = isEmpty ? [HEADERS, ...cards.map(cardToRow)] : cards.map(cardToRow)

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: 'A1',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: rows },
    })

    return { success: true }
  } catch (err: unknown) {
    console.error('[sheets] append error:', err)
    const e = err as { code?: number; message?: string; status?: number }
    const code = e?.code ?? e?.status ?? 'unknown'
    const msg = e?.message ?? 'unknown error'
    return { error: `Sheets write failed (${code}): ${msg}` }
  }
}
