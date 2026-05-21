'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils'
import { Wallet, Users, TrendingUp, Clock, ChevronRight, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import type { TreasuryCurrent, Treasury } from '@/types'

interface Props {
  initialTreasury: TreasuryCurrent
  initialClients: any[]
  initialSubscriptions: any[]
  initialExpenses: any[]
  initialHistory: Treasury[]
}

function KPICard({
  title, value, subtitle, icon: Icon, accent, pulse,
}: {
  title: string; value: string; subtitle?: string
  icon: React.ElementType; accent: string; pulse?: boolean
}) {
  return (
    <div style={{
      background: 'var(--op-card)', border: '1px solid var(--op-border)',
      borderRadius: 12, padding: '20px 22px',
      display: 'flex', flexDirection: 'column', gap: 12,
      position: 'relative', overflow: 'hidden',
    }}>
      {pulse && (
        <span style={{
          position: 'absolute', top: 12, right: 12,
          width: 7, height: 7, borderRadius: '50%',
          background: '#00D4AA',
          boxShadow: '0 0 0 0 rgba(0,212,170,0.4)',
          animation: 'liveping 2s infinite',
        }} />
      )}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--op-muted)' }}>{title}</div>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: `${accent}15`, border: `1px solid ${accent}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={accent} />
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: accent, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.02em' }}>
        {value}
      </div>
      {subtitle && <div style={{ fontSize: 12, color: 'var(--op-dim)' }}>{subtitle}</div>}
    </div>
  )
}

function MonthlyExpensesCard({ total, abdel, zakaria, shared, count }: {
  total: number; abdel: number; zakaria: number; shared: number; count: number
}) {
  const [selected, setSelected] = useState<'all' | 'abdel' | 'zakaria' | 'shared'>('all')

  const options = [
    { key: 'all',     label: 'All',       value: total,   color: '#FFA502' },
    { key: 'abdel',   label: 'Abdellatif',value: abdel,   color: '#6C63FF' },
    { key: 'zakaria', label: 'Zakaria',   value: zakaria, color: '#00D4AA' },
    { key: 'shared',  label: 'One Peak',  value: shared,  color: '#FFA502' },
  ] as const

  const active = options.find(o => o.key === selected)!

  return (
    <div style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', borderRadius: 12, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--op-muted)' }}>Monthly Expenses</div>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(255,165,2,0.1)', border: '1px solid rgba(255,165,2,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TrendingUp size={16} color="#FFA502" />
        </div>
      </div>

      {/* Toggle buttons */}
      <div style={{ display: 'flex', gap: 5, background: 'var(--op-bg)', borderRadius: 8, padding: 3 }}>
        {options.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setSelected(key)}
            style={{
              flex: 1, padding: '5px 4px', borderRadius: 6, border: 'none', cursor: 'pointer',
              fontSize: 10, fontWeight: 700, letterSpacing: '0.02em',
              fontFamily: "'Outfit', sans-serif",
              background: selected === key ? active.color : 'transparent',
              color: selected === key ? (key === 'all' || key === 'shared' ? '#0F1117' : '#fff') : 'var(--op-dim)',
              transition: 'all 0.15s',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Value */}
      <div style={{ fontSize: 28, fontWeight: 700, color: active.color, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.02em' }}>
        {formatCurrency(active.value)}
      </div>
      <div style={{ fontSize: 12, color: 'var(--op-dim)' }}>
        {count} active subscription{count !== 1 ? 's' : ''}
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1E2130', border: '1px solid var(--op-border)', borderRadius: 8, padding: '10px 14px', fontSize: 12, fontFamily: "'Outfit', sans-serif" }}>
      <div style={{ color: 'var(--op-muted)', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <span>{p.name}</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

function computeKPIs(treasury: TreasuryCurrent, clients: any[], subscriptions: any[], expenses: any[]) {
  const currentBalance = treasury.current_balance ?? 0
  const totalToCollect = clients.reduce((s: number, c: any) => s + Math.max(0, (c.total_amount ?? 0) - (c.paid_amount ?? 0)), 0)
  function monthlyEquiv(sub: any) {
    if (sub.frequency === 'yearly') return sub.amount / 12
    if (sub.frequency === 'quarterly') return sub.amount / 3
    return sub.amount
  }
  const monthlyExpenses = subscriptions.reduce((s: number, sub: any) => s + monthlyEquiv(sub), 0)
  const monthlyAbdel = subscriptions.filter((s: any) => s.owner === 'abdel').reduce((s: number, sub: any) => s + monthlyEquiv(sub), 0)
  const monthlyZakaria = subscriptions.filter((s: any) => s.owner === 'zakaria').reduce((s: number, sub: any) => s + monthlyEquiv(sub), 0)
  const monthlyShared = subscriptions.filter((s: any) => s.owner === 'shared').reduce((s: number, sub: any) => s + monthlyEquiv(sub), 0)
  const runwayMonths = monthlyExpenses > 0 ? currentBalance / monthlyExpenses : 0

  let abdelNet = 0, zakariaNet = 0
  for (const exp of expenses) {
    if (exp.paid_by === 'onepeak') continue
    if (exp.paid_by === 'abdel') { abdelNet += exp.amount - exp.share_abdel; zakariaNet -= exp.share_zakaria }
    else { zakariaNet += exp.amount - exp.share_zakaria; abdelNet -= exp.share_abdel }
  }
  const owesAmount = Math.abs(abdelNet - zakariaNet) / 2
  const abdelOwesZakaria = abdelNet < zakariaNet

  return { currentBalance, totalToCollect, monthlyExpenses, monthlyAbdel, monthlyZakaria, monthlyShared, runwayMonths, owesAmount, abdelOwesZakaria }
}

export function DashboardClient({ initialTreasury, initialClients, initialSubscriptions, initialExpenses, initialHistory }: Props) {
  const [treasury, setTreasury] = useState(initialTreasury)
  const [clients, setClients] = useState(initialClients)
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [history, setHistory] = useState(initialHistory)
  const [lastRefreshed, setLastRefreshed] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)

  const supabase = createClient()

  const refresh = useCallback(async () => {
    setRefreshing(true)
    const [
      { data: t }, { data: c }, { data: s }, { data: e }, { data: h },
    ] = await Promise.all([
      supabase.from('treasury_current').select('*').single(),
      supabase.from('clients').select('*'),
      supabase.from('subscriptions').select('*').eq('status', 'active'),
      supabase.from('expenses').select('paid_by, amount, share_abdel, share_zakaria'),
      supabase.from('treasury').select('*').order('month', { ascending: true }).limit(12),
    ])
    if (t) setTreasury(t)
    if (c) setClients(c)
    if (s) setSubscriptions(s)
    if (e) setExpenses(e)
    if (h) setHistory(h)
    setLastRefreshed(new Date())
    setRefreshing(false)
  }, [])

  // Real-time subscriptions
  useEffect(() => {
    const channel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'treasury_current' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_payments' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subscriptions' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, () => refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'treasury' }, () => refresh())
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [refresh])

  const { currentBalance, totalToCollect, monthlyExpenses, monthlyAbdel, monthlyZakaria, monthlyShared, runwayMonths, owesAmount, abdelOwesZakaria } = computeKPIs(treasury, clients, subscriptions, expenses)

  const topSubs = [...subscriptions].sort((a, b) => b.amount - a.amount).slice(0, 6)
  const clientsWithBalance = clients.filter((c: any) => c.total_amount - c.paid_amount > 0)

  const ownerLabel: Record<string, string> = { abdel: 'Abdellatif', zakaria: 'Zakaria', shared: 'Shared' }

  // Chart data from treasury history
  const chartData = history.map(row => ({
    name: formatMonth(row.month).replace(' 20', " '"),
    Income: row.income,
    Expenses: row.expenses_total,
    Net: row.closing_balance - row.opening_balance,
  }))

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--op-text)', letterSpacing: '-0.02em' }}>Dashboard</h1>
          <p style={{ color: 'var(--op-muted)', fontSize: 14, marginTop: 3 }}>One Peak financial overview</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--op-dim)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00D4AA', display: 'inline-block', boxShadow: '0 0 6px rgba(0,212,170,0.6)' }} />
            Live · {lastRefreshed.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <button
            onClick={refresh}
            disabled={refreshing}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'transparent', color: 'var(--op-muted)', fontSize: 12, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
          >
            <RefreshCw size={12} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <KPICard title="Current Balance" value={formatCurrency(currentBalance)}
          subtitle={treasury.updated_at ? `Updated ${formatDate(treasury.updated_at)}` : 'Not set'}
          icon={Wallet} accent="#00D4AA" pulse />
        <KPICard title="To Collect" value={formatCurrency(totalToCollect)}
          subtitle={`${clientsWithBalance.length} client${clientsWithBalance.length !== 1 ? 's' : ''} pending`}
          icon={Users} accent="#6C63FF" />
        <MonthlyExpensesCard
          total={monthlyExpenses}
          abdel={monthlyAbdel}
          zakaria={monthlyZakaria}
          shared={monthlyShared}
          count={subscriptions.length}
        />
        <KPICard title="Runway" value={`${runwayMonths.toFixed(1)} mo`}
          subtitle={runwayMonths < 3 ? '⚠️ Low runway' : runwayMonths > 6 ? '✓ Healthy' : 'Monitor closely'}
          icon={Clock}
          accent={runwayMonths < 3 ? '#FF4757' : runwayMonths < 6 ? '#FFA502' : '#00D4AA'} />
      </div>

      {/* Main content: tables + chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, alignItems: 'start' }}>

        {/* Left column: tables */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Top subscriptions */}
          <div className="op-card" style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px 10px', borderBottom: '1px solid var(--op-border)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--op-text)' }}>Top Subscriptions</div>
              <Link href="/subscriptions" style={{ fontSize: 12, color: 'var(--op-accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 2 }}>
                View all <ChevronRight size={12} />
              </Link>
            </div>
            {topSubs.length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: 'var(--op-dim)', fontSize: 13 }}>No subscriptions yet</div>
            ) : (
              <table>
                <thead><tr><th>Name</th><th>Owner</th><th style={{ textAlign: 'right' }}>Amount</th><th style={{ textAlign: 'right' }}>Day</th></tr></thead>
                <tbody>
                  {topSubs.map((s: any) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td style={{ color: 'var(--op-muted)', fontSize: 12 }}>{ownerLabel[s.owner]}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757' }}>{formatCurrency(s.amount)}</td>
                      <td style={{ textAlign: 'right', color: 'var(--op-dim)', fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>{s.billing_day}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Clients with balance */}
          <div className="op-card" style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px 10px', borderBottom: '1px solid var(--op-border)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--op-text)' }}>Pending Payments</div>
              <Link href="/clients" style={{ fontSize: 12, color: 'var(--op-accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 2 }}>
                View all <ChevronRight size={12} />
              </Link>
            </div>
            {clientsWithBalance.length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: 'var(--op-dim)', fontSize: 13 }}>All clients up to date ✓</div>
            ) : (
              <table>
                <thead><tr><th>Client</th><th style={{ textAlign: 'right' }}>Total</th><th style={{ textAlign: 'right' }}>Remaining</th></tr></thead>
                <tbody>
                  {clientsWithBalance.map((c: any) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 500 }}>{c.name}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: 'var(--op-muted)', fontSize: 13 }}>{formatCurrency(c.total_amount)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757', fontWeight: 700 }}>{formatCurrency(c.total_amount - c.paid_amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right column: chart + balance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Monthly chart */}
          <div className="op-card" style={{ padding: '18px 16px 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--op-text)', marginBottom: 16 }}>
              Monthly Income vs Expenses
            </div>
            {chartData.length === 0 ? (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--op-dim)', fontSize: 13 }}>
                Add treasury history to see the chart
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} barCategoryGap="30%" barGap={3}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--op-dim)', fontSize: 10, fontFamily: 'Outfit' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--op-dim)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={v => `€${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
                    width={44}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Legend
                    wrapperStyle={{ fontSize: 11, fontFamily: 'Outfit', color: 'var(--op-muted)', paddingTop: 8 }}
                  />
                  <Bar dataKey="Income" fill="#00D4AA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#FF4757" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Internal balance */}
          <div className="op-card" style={{ padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--op-text)', marginBottom: 14 }}>Internal Balance</div>
            {expenses.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--op-dim)', fontSize: 13, padding: '10px 0' }}>No shared expenses yet</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 14px', borderRadius: 8,
                  background: abdelOwesZakaria ? 'rgba(255,71,87,0.06)' : 'rgba(0,212,170,0.06)',
                  border: `1px solid ${abdelOwesZakaria ? 'rgba(255,71,87,0.2)' : 'rgba(0,212,170,0.2)'}`,
                }}>
                  <span style={{ fontSize: 13, color: 'var(--op-muted)' }}>
                    {abdelOwesZakaria ? 'Abdel owes Zakaria' : owesAmount > 0 ? 'Zakaria owes Abdel' : 'All settled ✓'}
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: abdelOwesZakaria ? '#FF4757' : '#00D4AA', fontSize: 16 }}>
                    {formatCurrency(owesAmount)}
                  </span>
                </div>
                <Link href="/expenses" style={{ textAlign: 'center', fontSize: 12, color: 'var(--op-accent)', textDecoration: 'none' }}>
                  View expense details →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes liveping {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0,212,170,0.4); }
          50% { box-shadow: 0 0 0 5px rgba(0,212,170,0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
