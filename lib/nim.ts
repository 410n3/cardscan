import { Card, ExtractResponse } from '@/lib/types'

const NIM_BASE_URL = 'https://integrate.api.nvidia.com/v1'
const NIM_MODEL = 'meta/llama-3.2-11b-vision-instruct'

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
    response = await fetch(`${NIM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: NIM_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: EXTRACTION_PROMPT },
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${base64Image}` },
              },
            ],
          },
        ],
        max_tokens: 512,
      }),
    })
  } catch {
    return { error: 'Extraction failed — network error' }
  }

  if (!response.ok) {
    return { error: 'Extraction failed — check your NIM API key' }
  }

  const data = await response.json()
  const content: string = data.choices?.[0]?.message?.content ?? ''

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
    },
  }
}
