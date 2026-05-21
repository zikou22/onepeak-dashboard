export interface Subscription {
  id: string
  name: string
  category: string
  owner: 'abdel' | 'zakaria' | 'shared'
  amount: number
  billing_day: number
  frequency: 'monthly' | 'yearly' | 'quarterly'
  status: 'active' | 'paused'
  notes?: string
  created_at?: string
}

export interface Client {
  id: string
  name: string
  status: 'active' | 'pending' | 'completed'
  contract_type: string
  start_date: string
  total_amount: number
  paid_amount: number
  monthly_amount?: number
  next_payment_date?: string
  notes?: string
  created_at?: string
}

export interface Expense {
  id: string
  description: string
  paid_by: 'abdel' | 'zakaria' | 'onepeak'
  amount: number
  share_abdel: number
  share_zakaria: number
  category: string
  date: string
  paid: boolean
  created_at?: string
}

export interface Treasury {
  id: string
  month: string
  opening_balance: number
  income: number
  expenses_total: number
  closing_balance: number
  updated_at: string
}

export interface TreasuryCurrent {
  id: string
  current_balance: number
  updated_at: string
}

export interface KPIData {
  current_balance: number
  total_to_collect: number
  monthly_expenses: number
  runway_months: number
  balance_updated_at: string
}
