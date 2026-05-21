'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { formatCurrency, formatMonth } from '@/lib/utils'
import type { Treasury, TreasuryCurrent } from '@/types'
import { Check, Pencil, Save, TrendingUp, TrendingDown, Clock, Plus } from 'lucide-react'

function StatCard({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string
  value: string
  color: string
  icon: React.ElementType
}) {
  return (
    <div style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', borderRadius: 12, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 12, color: 'var(--op-muted)', fontWeight: 500 }}>{label}</span>
        <Icon size={15} color={color} />
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 22, fontWeight: 700, color, letterSpacing: '-0.02em' }}>
        {value}
      </div>
    </div>
  )
}

export function TreasuryClient({
  initialCurrent,
  initialHistory,
  monthlyExpenses,
  toCollect,
}: {
  initialCurrent: TreasuryCurrent
  initialHistory: Treasury[]
  monthlyExpenses: number
  toCollect: number
}) {
  const supabase = createClient()
  const [current, setCurrent] = useState(initialCurrent)
  const [history, setHistory] = useState(initialHistory)
  const [balanceInput, setBalanceInput] = useState(String(initialCurrent.current_balance))
  const [savingBalance, setSavingBalance] = useState(false)

  // Editing history row
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editRow, setEditRow] = useState<Partial<Treasury>>({})

  // New history row
  const [addingRow, setAddingRow] = useState(false)
  const [newRow, setNewRow] = useState<Omit<Treasury, 'id' | 'updated_at'>>({
    month: new Date().toISOString().slice(0, 7),
    opening_balance: 0,
    income: 0,
    expenses_total: 0,
    closing_balance: 0,
  })

  const runway = monthlyExpenses > 0 ? current.current_balance / monthlyExpenses : 0
  const projected = current.current_balance + toCollect - monthlyExpenses

  async function saveBalance() {
    const val = parseFloat(balanceInput)
    if (isNaN(val)) { toast.error('Invalid amount'); return }
    setSavingBalance(true)
    const supabase = createClient()
    const now = new Date().toISOString()

    if (current.id) {
      const { data, error } = await supabase
        .from('treasury_current')
        .update({ current_balance: val, updated_at: now })
        .eq('id', current.id)
        .select()
        .single()
      if (error) { toast.error('Failed to save: ' + error.message); setSavingBalance(false); return }
      setCurrent(data)
    } else {
      const { data, error } = await supabase
        .from('treasury_current')
        .insert({ current_balance: val, updated_at: now })
        .select()
        .single()
      if (error) { toast.error('Failed to save: ' + error.message); setSavingBalance(false); return }
      setCurrent(data)
    }
    toast.success('Balance updated')
    setSavingBalance(false)
  }

  function startEdit(row: Treasury) {
    setEditingId(row.id)
    setEditRow({ ...row })
  }

  async function saveEdit() {
    if (!editingId) return
    const supabase = createClient()
    const { data: updated, error } = await supabase
      .from('treasury')
      .update({
        opening_balance: editRow.opening_balance,
        income: editRow.income,
        expenses_total: editRow.expenses_total,
        closing_balance: editRow.closing_balance ?? (editRow.opening_balance ?? 0) + (editRow.income ?? 0) - (editRow.expenses_total ?? 0),
      })
      .eq('id', editingId)
      .select()
      .single()
    if (error) { toast.error('Failed to save: ' + error.message); return }
    setHistory(h => h.map(r => r.id === editingId ? updated : r))
    setEditingId(null)
    toast.success('Row updated')
  }

  async function addHistoryRow() {
    const supabase = createClient()
    const closing = newRow.opening_balance + newRow.income - newRow.expenses_total
    const { data: created, error } = await supabase
      .from('treasury')
      .insert({ ...newRow, closing_balance: closing, updated_at: new Date().toISOString() })
      .select()
      .single()
    if (error) { toast.error('Failed to add row: ' + error.message); return }
    setHistory(h => [created, ...h])
    setAddingRow(false)
    setNewRow({ month: new Date().toISOString().slice(0, 7), opening_balance: 0, income: 0, expenses_total: 0, closing_balance: 0 })
    toast.success('Month added')
  }

  const inp = (width?: number | string) => ({
    width: width ?? '100%',
    padding: '7px 10px',
    borderRadius: 6,
    border: '1px solid var(--op-border)',
    background: 'var(--op-bg)',
    color: 'var(--op-text)',
    fontSize: 13,
    outline: 'none',
    fontFamily: "'JetBrains Mono', monospace",
    textAlign: 'right' as const,
  })

  return (
    <div className="page-enter" style={{ maxWidth: 1000 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--op-text)', letterSpacing: '-0.02em' }}>Treasury</h1>
        <p style={{ color: 'var(--op-muted)', fontSize: 14, marginTop: 3 }}>Balance & runway management</p>
      </div>

      {/* Balance update */}
      <div style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', borderRadius: 14, padding: '24px', marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--op-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
          Current Balance
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 320 }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--op-muted)', fontSize: 18, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>€</span>
            <input
              type="number"
              value={balanceInput}
              onChange={e => setBalanceInput(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px 12px 34px',
                borderRadius: 10,
                border: '1px solid var(--op-border)',
                background: 'var(--op-bg)',
                color: '#00D4AA',
                fontSize: 28,
                fontWeight: 700,
                fontFamily: "'JetBrains Mono', monospace",
                outline: 'none',
                letterSpacing: '-0.02em',
              }}
              onFocus={e => ((e.target as HTMLInputElement).style.borderColor = 'rgba(0,212,170,0.5)')}
              onBlur={e => ((e.target as HTMLInputElement).style.borderColor = 'var(--op-border)')}
            />
          </div>
          <button
            onClick={saveBalance}
            disabled={savingBalance}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 20px', borderRadius: 8, border: 'none', background: '#00D4AA', color: '#0F1117', fontSize: 13, fontWeight: 700, cursor: savingBalance ? 'not-allowed' : 'pointer', opacity: savingBalance ? 0.7 : 1, fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.01em' }}
          >
            <Save size={15} />
            {savingBalance ? 'Saving…' : 'Update Balance'}
          </button>
          {current.updated_at && (
            <div style={{ fontSize: 12, color: 'var(--op-dim)', marginLeft: 4 }}>
              Last updated: {new Date(current.updated_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard label="Projected Balance" value={formatCurrency(projected)} color={projected >= 0 ? '#00D4AA' : '#FF4757'} icon={projected >= 0 ? TrendingUp : TrendingDown} />
        <StatCard label="Monthly Expenses" value={formatCurrency(monthlyExpenses)} color="#FF4757" icon={TrendingDown} />
        <StatCard label="To Collect" value={formatCurrency(toCollect)} color="#6C63FF" icon={TrendingUp} />
        <StatCard
          label="Runway"
          value={`${runway.toFixed(1)} months`}
          color={runway < 3 ? '#FF4757' : runway < 6 ? '#FFA502' : '#00D4AA'}
          icon={Clock}
        />
      </div>

      {/* History table */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--op-text)' }}>Monthly History</div>
        <button
          onClick={() => setAddingRow(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'transparent', color: 'var(--op-muted)', fontSize: 13, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
        >
          <Plus size={13} /> Add Month
        </button>
      </div>

      <div className="op-card" style={{ overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th style={{ textAlign: 'right' }}>Opening</th>
              <th style={{ textAlign: 'right' }}>Income</th>
              <th style={{ textAlign: 'right' }}>Expenses</th>
              <th style={{ textAlign: 'right' }}>Closing</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {addingRow && (
              <tr style={{ background: 'rgba(108,99,255,0.04)' }}>
                <td>
                  <input type="month" value={newRow.month} onChange={e => setNewRow(r => ({ ...r, month: e.target.value }))}
                    style={{ ...inp(120), textAlign: 'left', fontSize: 12 }} />
                </td>
                {(['opening_balance', 'income', 'expenses_total'] as const).map(field => (
                  <td key={field} style={{ textAlign: 'right' }}>
                    <input type="number" value={newRow[field]} onChange={e => setNewRow(r => ({ ...r, [field]: parseFloat(e.target.value) || 0 }))} style={inp(100)} />
                  </td>
                ))}
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: (newRow.opening_balance + newRow.income - newRow.expenses_total) >= 0 ? '#00D4AA' : '#FF4757', fontSize: 13 }}>
                  {formatCurrency(newRow.opening_balance + newRow.income - newRow.expenses_total)}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    <button onClick={addHistoryRow} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(0,212,170,0.3)', background: 'transparent', cursor: 'pointer', color: '#00D4AA' }}><Check size={12} /></button>
                    <button onClick={() => setAddingRow(false)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)', fontSize: 11 }}>✕</button>
                  </div>
                </td>
              </tr>
            )}
            {history.length === 0 && !addingRow ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--op-dim)' }}>
                  No history yet — click "Add Month" to start
                </td>
              </tr>
            ) : null}
            {history.map(row => {
              const isEditing = editingId === row.id
              const net = row.closing_balance - row.opening_balance
              return (
                <tr key={row.id}>
                  <td style={{ fontWeight: 500, fontSize: 13 }}>{formatMonth(row.month)}</td>
                  {isEditing ? (
                    <>
                      {(['opening_balance', 'income', 'expenses_total'] as const).map(field => (
                        <td key={field} style={{ textAlign: 'right' }}>
                          <input type="number" value={editRow[field] ?? 0}
                            onChange={e => setEditRow(r => ({ ...r, [field]: parseFloat(e.target.value) || 0 }))}
                            style={inp(100)} />
                        </td>
                      ))}
                      <td style={{ textAlign: 'right' }}>
                        <input type="number" value={editRow.closing_balance ?? 0}
                          onChange={e => setEditRow(r => ({ ...r, closing_balance: parseFloat(e.target.value) || 0 }))}
                          style={inp(100)} />
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>{formatCurrency(row.opening_balance)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#00D4AA', fontSize: 13 }}>{formatCurrency(row.income)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757', fontSize: 13 }}>{formatCurrency(row.expenses_total)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: row.closing_balance >= row.opening_balance ? '#00D4AA' : '#FF4757', fontSize: 13 }}>
                        {formatCurrency(row.closing_balance)}
                        <span style={{ fontSize: 10, color: net >= 0 ? '#00D4AA' : '#FF4757', marginLeft: 6 }}>
                          ({net >= 0 ? '+' : ''}{formatCurrency(net)})
                        </span>
                      </td>
                    </>
                  )}
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {isEditing ? (
                        <>
                          <button onClick={saveEdit} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(0,212,170,0.3)', background: 'transparent', cursor: 'pointer', color: '#00D4AA' }}><Check size={12} /></button>
                          <button onClick={() => setEditingId(null)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)', fontSize: 11 }}>✕</button>
                        </>
                      ) : (
                        <button onClick={() => startEdit(row)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)' }}>
                          <Pencil size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Runway bar */}
      {monthlyExpenses > 0 && (
        <div style={{ marginTop: 20, background: 'var(--op-card)', border: '1px solid var(--op-border)', borderRadius: 12, padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 13, color: 'var(--op-muted)', fontWeight: 500 }}>Runway Visualization</span>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono', monospace", color: runway < 3 ? '#FF4757' : runway < 6 ? '#FFA502' : '#00D4AA', fontWeight: 700 }}>
              {runway.toFixed(1)} months
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: 'var(--op-border)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                borderRadius: 4,
                width: `${Math.min(100, (runway / 12) * 100)}%`,
                background: runway < 3 ? '#FF4757' : runway < 6 ? 'linear-gradient(90deg, #FFA502, #FF8C00)' : 'linear-gradient(90deg, #00D4AA, #00B894)',
                transition: 'width 0.5s ease',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--op-dim)' }}>
            <span>0</span><span>3 mo</span><span>6 mo</span><span>9 mo</span><span>12 mo</span>
          </div>
        </div>
      )}
    </div>
  )
}
