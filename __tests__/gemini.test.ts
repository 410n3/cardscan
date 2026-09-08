import { extractCardFromImage } from '@/lib/gemini'
import { Card } from '@/lib/types'

const mockCard: Card = {
  company: 'Acme Corp',
  name: 'John Doe',
  phone: '+1 555-1234',
  email: 'john@acme.com',
  website: 'acme.com',
  address: '123 Main St',
  leadType: 'End Customer',
  importance: 'Medium',
}

global.fetch = jest.fn()

describe('extractCardFromImage', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns extracted card fields on success', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: JSON.stringify(mockCard) }] } }],
      }),
    })

    const result = await extractCardFromImage('base64imagedata', 'test-api-key')
    expect(result.card).toEqual(mockCard)
  })

  it('returns error when Gemini response is not ok', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Unauthorized' }),
      text: async () => '{"message": "Unauthorized"}',
    })

    const result = await extractCardFromImage('base64imagedata', 'bad-key')
    expect(result.error).toMatch(/extraction failed/i)
  })

  it('returns error when response JSON is not a business card', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{"random": "object"}' }] } }],
      }),
    })

    const result = await extractCardFromImage('base64imagedata', 'test-api-key')
    expect(result.error).toMatch(/not a business card/i)
  })

  it('returns error on network failure', async () => {
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('network down'))
    const result = await extractCardFromImage('base64imagedata', 'test-api-key')
    expect(result.error).toMatch(/network error/i)
  })
})
