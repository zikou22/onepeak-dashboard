import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from './DashboardClient'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [
    { data: treasuryCurrent },
    { data: clients },
    { data: subscriptions },
    { data: expenses },
    { data: history },
  ] = await Promise.all([
    supabase.from('treasury_current').select('*').single(),
    supabase.from('clients').select('*'),
    supabase.from('subscriptions').select('*').eq('status', 'active'),
    supabase.from('expenses').select('paid_by, amount, share_abdel, share_zakaria'),
    supabase.from('treasury').select('*').order('month', { ascending: true }).limit(12),
  ])

  return (
    <DashboardClient
      initialTreasury={treasuryCurrent ?? { id: '', current_balance: 0, updated_at: '' }}
      initialClients={clients ?? []}
      initialSubscriptions={subscriptions ?? []}
      initialExpenses={expenses ?? []}
      initialHistory={history ?? []}
    />
  )
}
