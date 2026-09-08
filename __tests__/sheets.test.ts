import { appendCardsToSheet } from '@/lib/sheets'
import { Card } from '@/lib/types'

const mockCards: Card[] = [
  { company: 'Acme', name: 'John', phone: '555', email: 'j@a.com', website: 'a.com', address: 'NY', leadType: 'End Customer', importance: 'Medium' },
]

jest.mock('googleapis', () => ({
  google: {
    auth: {
      OAuth2: jest.fn().mockImplementation(() => ({
        setCredentials: jest.fn(),
      })),
    },
    sheets: jest.fn().mockReturnValue({
      spreadsheets: {
        values: {
          get: jest.fn().mockResolvedValue({ data: { values: [['existing']] } }),
          append: jest.fn().mockResolvedValue({ data: {} }),
        },
      },
    }),
  },
}))

describe('appendCardsToSheet', () => {
  it('appends card rows to the sheet', async () => {
    const result = await appendCardsToSheet({
      sheetId: 'test-sheet-id',
      cards: mockCards,
      accessToken: 'mock-token',
    })
    expect(result.success).toBe(true)
  })

  it('returns error when Sheets API throws', async () => {
    const { google } = require('googleapis')
    google.sheets.mockReturnValueOnce({
      spreadsheets: {
        values: {
          get: jest.fn().mockResolvedValue({ data: { values: [] } }),
          append: jest.fn().mockRejectedValueOnce(new Error('quota exceeded')),
        },
      },
    })

    const result = await appendCardsToSheet({
      sheetId: 'test-sheet-id',
      cards: mockCards,
      accessToken: 'mock-token',
    })
    expect(result.error).toMatch(/Sheets write failed/)
  })
})
