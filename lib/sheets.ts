import { google } from 'googleapis'
import { Card, SheetsResponse } from '@/lib/types'

const HEADERS = ['Company', 'Name', 'Phone', 'Email', 'Website', 'Address']

function cardToRow(card: Card): string[] {
  return [card.company, card.name, card.phone, card.email, card.website, card.address]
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
    const message = err instanceof Error ? err.message : 'Unknown error'
    return { error: `Sheets write failed: ${message}` }
  }
}
