import { Card, ExtractResponse } from '@/lib/types'

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'
const GEMINI_MODEL = 'gemini-3.1-flash-lite'

const EXTRACTION_PROMPT = `You are a business card data extractor.
Look at this business card image and extract the following fields as a JSON object with exactly these keys:
company, name, phone, email, website, address.
If a field is not present on the card, set it to an empty string.
Respond with ONLY the JSON object, no explanation.`

export async function extractCardFromImage(
  base64Image: string,
  apiKey: string
): Promise<ExtractResponse> {
  let response: Response
  try {
    response = await fetch(
      `${GEMINI_BASE_URL}/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: EXTRACTION_PROMPT },
                { inline_data: { mime_type: 'image/jpeg', data: base64Image } },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: 512,
            responseMimeType: 'application/json',
          },
        }),
      }
    )
  } catch {
    return { error: 'Extraction failed — network error' }
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    console.error('[gemini] extract error:', response.status, body)
    return { error: 'Extraction failed — check your Gemini API key' }
  }

  const data = await response.json()
  const content: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

  let card: Card
  try {
    card = JSON.parse(content)
  } catch {
    return { error: 'Extraction failed — unexpected response format' }
  }

  if (typeof card !== 'object' || card === null || Array.isArray(card)) {
    return { error: 'Not a business card — try a clearer image' }
  }

  if (!card.name && !card.company) {
    return { error: 'Not a business card — try a clearer image' }
  }

  return {
    card: {
      company: card.company ?? '',
      name: card.name ?? '',
      phone: card.phone ?? '',
      email: card.email ?? '',
      website: card.website ?? '',
      address: card.address ?? '',
      leadType: 'End Customer',
      importance: 'Medium',
    },
  }
}
