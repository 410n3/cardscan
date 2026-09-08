/**
 * @jest-environment node
 */
process.env.GEMINI_API_KEY = 'test-key'

import { POST } from '@/app/api/extract/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/gemini', () => ({
  extractCardFromImage: jest.fn().mockResolvedValue({
    card: {
      company: 'Acme', name: 'John', phone: '555',
      email: 'j@a.com', website: 'a.com', address: 'NY',
    },
  }),
}))

describe('POST /api/extract', () => {
  it('returns extracted card on valid image', async () => {
    const req = new NextRequest('http://localhost/api/extract', {
      method: 'POST',
      body: JSON.stringify({ image: 'base64data' }),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.card.company).toBe('Acme')
  })

  it('returns 400 when image is missing', async () => {
    const req = new NextRequest('http://localhost/api/extract', {
      method: 'POST',
      body: JSON.stringify({}),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 422 when NIM returns an error', async () => {
    const { extractCardFromImage } = require('@/lib/gemini')
    ;(extractCardFromImage as jest.Mock).mockResolvedValueOnce({ error: 'Not a business card' })

    const req = new NextRequest('http://localhost/api/extract', {
      method: 'POST',
      body: JSON.stringify({ image: 'base64data' }),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.error).toBe('Not a business card')
  })
})
