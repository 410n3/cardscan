export type LeadType = 'End Customer' | 'Distributor' | 'Consultants' | 'System Integrators' | 'Projects' | 'Others'
export type Importance = 'Low' | 'Medium' | 'High'

export const LEAD_TYPE_OPTIONS: LeadType[] = ['End Customer', 'Distributor', 'Consultants', 'System Integrators', 'Projects', 'Others']
export const IMPORTANCE_OPTIONS: Importance[] = ['Low', 'Medium', 'High']

export interface Card {
  company: string
  name: string
  phone: string
  email: string
  website: string
  address: string
  leadType: LeadType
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
