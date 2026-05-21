import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    const [
      { data: treasuryCurrent },
      { data: clients },
      { data: subscriptions },
      { data: expenses },
    ] = await Promise.all([
      supabase.from('treasury_current').select('*').single(),
      supabase.from('clients').select('total_amount, paid_amount, status'),
      supabase.from('subscriptions').select('amount, frequency, status').eq('status', 'active'),
      supabase.from('expenses').select('paid_by, amount, share_abdel, share_zakaria'),
    ])

    const currentBalance = treasuryCurrent?.current_balance ?? 0

    const totalToCollect = (clients ?? []).reduce(
      (sum, c) => sum + Math.max(0, (c.total_amount ?? 0) - (c.paid_amount ?? 0)),
      0
    )

    const monthlyExpenses = (subscriptions ?? []).reduce((sum, s) => {
      if (s.frequency === 'yearly') return sum + s.amount / 12
      if (s.frequency === 'quarterly') return sum + s.amount / 3
      return sum + s.amount
    }, 0)

    const runwayMonths = monthlyExpenses > 0 ? currentBalance / monthlyExpenses : 0

    // Balance calculation
    let abdelNet = 0
    let zakariaNet = 0
    for (const exp of expenses ?? []) {
      if (exp.paid_by === 'abdel') {
        abdelNet += exp.amount - exp.share_abdel
        zakariaNet -= exp.share_zakaria
      } else {
        zakariaNet += exp.amount - exp.share_zakaria
        abdelNet -= exp.share_abdel
      }
    }
    const diff = abdelNet - zakariaNet
    const balanceOwes = {
      who: diff < 0 ? 'abdel' : 'zakaria',
      to: diff < 0 ? 'zakaria' : 'abdel',
      amount: Math.abs(diff) / 2,
    }

    return NextResponse.json({
      current_balance: currentBalance,
      total_to_collect: totalToCollect,
      monthly_expenses: monthlyExpenses,
      runway_months: runwayMonths,
      projected_balance: currentBalance + totalToCollect - monthlyExpenses,
      balance_updated_at: treasuryCurrent?.updated_at ?? null,
      internal_balance: balanceOwes,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
