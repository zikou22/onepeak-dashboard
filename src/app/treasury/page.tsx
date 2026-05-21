import { createClient } from '@/lib/supabase/server'
import { TreasuryClient } from './TreasuryClient'

export default async function TreasuryPage() {
  const supabase = await createClient()
  const [
    { data: current },
    { data: history },
    { data: subscriptions },
    { data: clients },
  ] = await Promise.all([
    supabase.from('treasury_current').select('*').single(),
    supabase.from('treasury').select('*').order('month', { ascending: false }).limit(12),
    supabase.from('subscriptions').select('amount, frequency').eq('status', 'active'),
    supabase.from('clients').select('total_amount, paid_amount'),
  ])

  const monthlyExpenses = (subscriptions ?? []).reduce((sum, s) => {
    if (s.frequency === 'yearly') return sum + s.amount / 12
    if (s.frequency === 'quarterly') return sum + s.amount / 3
    return sum + s.amount
  }, 0)

  const toCollect = (clients ?? []).reduce(
    (sum, c) => sum + Math.max(0, c.total_amount - c.paid_amount), 0
  )

  return (
    <TreasuryClient
      initialCurrent={current ?? { id: '', current_balance: 0, updated_at: '' }}
      initialHistory={history ?? []}
      monthlyExpenses={monthlyExpenses}
      toCollect={toCollect}
    />
  )
}
