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
  leadTypeOther?: string
  importance: Importance
}

/** Resolves the lead type for display/export — the manual text when "Others" was typed in, else the picked option. */
export function leadTypeLabel(card: Pick<Card, 'leadType' | 'leadTypeOther'>): string {
  return card.leadType === 'Others' && card.leadTypeOther?.trim() ? card.leadTypeOther : card.leadType
}

export interface ExtractResponse {
  card?: Card
  error?: string
}

export interface SheetsResponse {
  success?: boolean
  error?: string
}
