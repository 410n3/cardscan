/**
 * @jest-environment node
 */
import { POST } from '@/app/api/sheets/route'
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { appendCardsToSheet } from '@/lib/sheets'

jest.mock('next-auth', () => ({ getServerSession: jest.fn() }))
jest.mock('@/app/api/auth/[...nextauth]/route', () => ({ authOptions: {} }))
jest.mock('@/lib/sheets', () => ({
  appendCardsToSheet: jest.fn().mockResolvedValue({ success: true }),
}))

const mockCard = {
  company: 'Acme', name: 'John', phone: '555',
  email: 'j@a.com', website: 'a.com', address: 'NY',
}

describe('POST /api/sheets', () => {
  it('returns 401 when not authenticated', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValueOnce(null)
    const req = new NextRequest('http://localhost/api/sheets', {
      method: 'POST',
      body: JSON.stringify({ sheetId: 'abc', cards: [mockCard] }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('returns success when authenticated and sheetId provided', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValueOnce({ accessToken: 'tok' })
    const req = new NextRequest('http://localhost/api/sheets', {
      method: 'POST',
      body: JSON.stringify({ sheetId: 'abc', cards: [mockCard] }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
    expect(appendCardsToSheet).toHaveBeenCalledWith(
      expect.objectContaining({ accessToken: 'tok' })
    )
  })

  it('returns 400 when sheetId is missing', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValueOnce({ accessToken: 'tok' })
    const req = new NextRequest('http://localhost/api/sheets', {
      method: 'POST',
      body: JSON.stringify({ cards: [mockCard] }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 when cards array is empty', async () => {
    ;(getServerSession as jest.Mock).mockResolvedValueOnce({ accessToken: 'tok' })
    const req = new NextRequest('http://localhost/api/sheets', {
      method: 'POST',
      body: JSON.stringify({ sheetId: 'abc', cards: [] }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
