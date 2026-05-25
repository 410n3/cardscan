import { parseSheetId } from '@/lib/parse-sheet-url'

describe('parseSheetId', () => {
  it('extracts sheet ID from a standard edit URL', () => {
    const url = 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit'
    expect(parseSheetId(url)).toBe('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms')
  })

  it('extracts sheet ID from a URL with gid fragment', () => {
    const url = 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit#gid=0'
    expect(parseSheetId(url)).toBe('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms')
  })

  it('returns null for a non-Sheets URL', () => {
    expect(parseSheetId('https://google.com')).toBeNull()
  })

  it('returns null for an empty string', () => {
    expect(parseSheetId('')).toBeNull()
  })
})
