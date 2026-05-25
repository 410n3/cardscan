export interface Card {
  company: string
  name: string
  phone: string
  email: string
  website: string
  address: string
}

export interface ExtractResponse {
  card?: Card
  error?: string
}

export interface SheetsResponse {
  success?: boolean
  error?: string
}
