export type LeadStatus = 'Cold' | 'Warm' | 'Hot'
export type Importance = 'Low' | 'Medium' | 'High'

export const LEAD_STATUS_OPTIONS: LeadStatus[] = ['Cold', 'Warm', 'Hot']
export const IMPORTANCE_OPTIONS: Importance[] = ['Low', 'Medium', 'High']

export interface Card {
  company: string
  name: string
  phone: string
  email: string
  website: string
  address: string
  leadStatus: LeadStatus
  importance: Importance
}

export interface ExtractResponse {
  card?: Card
  error?: string
}

export interface SheetsResponse {
  success?: boolean
  error?: string
}
