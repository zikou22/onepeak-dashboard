'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, ArrowRight, Building2, CheckCircle2, Circle } from 'lucide-react'
import { formatCurrency, formatDate, CATEGORIES } from '@/lib/utils'
import type { Expense } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const EMPTY: Omit<Expense, 'id' | 'created_at'> = {
  description: '',
  paid_by: 'abdel',
  amount: 0,
  share_abdel: 0,
  share_zakaria: 0,
  category: 'Other',
  date: new Date().toISOString().split('T')[0],
  paid: false,
}

const PAYER_LABELS: Record<string, string> = {
  abdel: 'Abdellatif',
  zakaria: 'Zakaria',
  onepeak: 'One Peak',
}

const PAYER_COLORS: Record<string, string> = {
  abdel: '#6C63FF',
  zakaria: '#00D4AA',
  onepeak: '#FFA502',
}

function ModalForm({ open, onClose, initial, onSave }: {
  open: boolean
  onClose: () => void
  initial: Omit<Expense, 'id' | 'created_at'>
  onSave: (data: Omit<Expense, 'id' | 'created_at'>) => Promise<void>
}) {
  const [form, setForm] = useState({ ...initial })
  const [saving, setSaving] = useState(false)

  const isOnePeak = form.paid_by === 'onepeak'

  function handleAmountChange(val: number) {
    if (isOnePeak) {
      setForm(f => ({ ...f, amount: val, share_abdel: 0, share_zakaria: 0 }))
    } else {
      const half = Math.round(val * 100 / 2) / 100
      setForm(f => ({ ...f, amount: val, share_abdel: half, share_zakaria: val - half }))
    }
  }

  function handlePayerChange(payer: Expense['paid_by']) {
    if (payer === 'onepeak') {
      setForm(f => ({ ...f, paid_by: payer, share_abdel: 0, share_zakaria: 0 }))
    } else {
      const half = Math.round(form.amount * 100 / 2) / 100
      setForm(f => ({ ...f, paid_by: payer, share_abdel: half, share_zakaria: form.amount - half }))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  const inp = { width: '100%', padding: '9px 12px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'var(--op-bg)', color: 'var(--op-text)', fontSize: 14, outline: 'none', fontFamily: "'Outfit', sans-serif" }
  const lbl = { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--op-muted)', marginBottom: 5 }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', maxWidth: 480 }}>
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--op-text)', fontFamily: "'Outfit', sans-serif" }}>
            {(initial as any).id ? 'Edit Expense' : 'Add Expense'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={lbl}>Description</label>
              <input style={inp} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
            </div>
            <div>
              <label style={lbl}>Category</label>
              <select style={inp} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Date</label>
              <input type="date" style={inp} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>

            {/* Payer — 3-way toggle */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={lbl}>Paid By</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['abdel', 'zakaria', 'onepeak'] as const).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePayerChange(p)}
                    style={{
                      flex: 1,
                      padding: '9px 10px',
                      borderRadius: 8,
                      border: `1px solid ${form.paid_by === p ? PAYER_COLORS[p] : 'var(--op-border)'}`,
                      background: form.paid_by === p ? `${PAYER_COLORS[p]}15` : 'transparent',
                      color: form.paid_by === p ? PAYER_COLORS[p] : 'var(--op-muted)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      fontFamily: "'Outfit', sans-serif",
                      transition: 'all 0.15s',
                    }}
                  >
                    {p === 'onepeak' && <Building2 size={12} />}
                    {PAYER_LABELS[p]}
                  </button>
                ))}
              </div>
              {isOnePeak && (
                <p style={{ fontSize: 11, color: '#FFA502', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building2 size={11} /> Company expense — not counted in personal balance
                </p>
              )}
            </div>

            <div>
              <label style={lbl}>Total Amount (€)</label>
              <input type="number" min="0" step="0.01" style={inp} value={form.amount} onChange={e => handleAmountChange(parseFloat(e.target.value) || 0)} required />
            </div>

            {!isOnePeak && (
              <>
                <div style={{ gridColumn: '1 / -1', height: 1, background: 'var(--op-border)', margin: '2px 0' }} />
                <div>
                  <label style={lbl}>Abdel Share (€)</label>
                  <input type="number" min="0" step="0.01" style={inp} value={form.share_abdel} onChange={e => {
                    const v = parseFloat(e.target.value) || 0
                    setForm(f => ({ ...f, share_abdel: v, share_zakaria: f.amount - v }))
                  }} />
                </div>
                <div>
                  <label style={lbl}>Zakaria Share (€)</label>
                  <input type="number" min="0" step="0.01" style={inp} value={form.share_zakaria} onChange={e => {
                    const v = parseFloat(e.target.value) || 0
                    setForm(f => ({ ...f, share_zakaria: v, share_abdel: f.amount - v }))
                  }} />
                </div>
                <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--op-dim)', padding: '6px 10px', borderRadius: 6, background: 'rgba(108,99,255,0.05)', border: '1px solid rgba(108,99,255,0.1)' }}>
                  Split: Abdel {((form.share_abdel / (form.amount || 1)) * 100).toFixed(0)}% · Zakaria {((form.share_zakaria / (form.amount || 1)) * 100).toFixed(0)}%
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose}
              style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'transparent', color: 'var(--op-muted)', fontSize: 13, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ padding: '8px 20px', borderRadius: 7, border: 'none', background: 'var(--op-accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, fontFamily: "'Outfit', sans-serif" }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ExpensesClient({ initialData }: { initialData: Expense[] }) {
  const [data, setData] = useState<Expense[]>(initialData)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)

  // Balance — only personal expenses (not onepeak)
  const balance = useMemo(() => {
    let abdelNet = 0
    let zakariaNet = 0
    for (const exp of data) {
      if (exp.paid_by === 'onepeak') continue // company expense, skip
      if (exp.paid_by === 'abdel') {
        abdelNet += exp.amount - exp.share_abdel
        zakariaNet -= exp.share_zakaria
      } else {
        zakariaNet += exp.amount - exp.share_zakaria
        abdelNet -= exp.share_abdel
      }
    }
    const diff = abdelNet - zakariaNet
    return { abdelOwes: diff < 0, amount: Math.abs(diff) / 2 }
  }, [data])

  async function handleSave(form: Omit<Expense, 'id' | 'created_at'>) {
    const supabase = createClient()
    if (editing) {
      const { data: updated, error } = await supabase.from('expenses').update(form).eq('id', editing.id).select().single()
      if (error) { toast.error('Failed to update: ' + error.message); return }
      setData(d => d.map(e => e.id === editing.id ? updated : e))
      toast.success('Expense updated')
    } else {
      const { data: created, error } = await supabase.from('expenses').insert(form).select().single()
      if (error) { toast.error('Failed to create: ' + error.message); return }
      setData(d => [created, ...d])
      toast.success('Expense added')
    }
    setModalOpen(false)
    setEditing(null)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this expense?')) return
    const supabase = createClient()
    // If the expense was paid, restore the amount to treasury before deleting
    const exp = data.find(e => e.id === id)
    if (exp?.paid) {
      const { data: treasury } = await supabase.from('treasury_current').select('*').single()
      if (treasury) {
        await supabase.from('treasury_current').update({
          current_balance: treasury.current_balance + exp.amount,
          updated_at: new Date().toISOString(),
        }).eq('id', treasury.id)
      }
    }
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) { toast.error('Failed to delete: ' + error.message); return }
    setData(d => d.filter(e => e.id !== id))
    toast.success('Expense deleted')
  }

  async function handleTogglePaid(exp: Expense) {
    const supabase = createClient()
    const newPaid = !exp.paid
    // Update expense paid status
    const { error } = await supabase.from('expenses').update({ paid: newPaid }).eq('id', exp.id)
    if (error) { toast.error('Failed to update: ' + error.message); return }
    // Adjust treasury balance
    const { data: treasury } = await supabase.from('treasury_current').select('*').single()
    if (treasury) {
      const delta = newPaid ? -exp.amount : +exp.amount
      await supabase.from('treasury_current').update({
        current_balance: treasury.current_balance + delta,
        updated_at: new Date().toISOString(),
      }).eq('id', treasury.id)
    }
    setData(d => d.map(e => e.id === exp.id ? { ...e, paid: newPaid } : e))
    toast.success(newPaid ? `−${formatCurrency(exp.amount)} deducted from treasury` : `+${formatCurrency(exp.amount)} restored to treasury`)
  }

  const personalExpenses = data.filter(e => e.paid_by !== 'onepeak')
  const companyExpenses = data.filter(e => e.paid_by === 'onepeak')
  const totalAmount = data.reduce((s, e) => s + e.amount, 0)
  const companyTotal = companyExpenses.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="page-enter" style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--op-text)', letterSpacing: '-0.02em' }}>Expenses</h1>
          <p style={{ color: 'var(--op-muted)', fontSize: 14, marginTop: 3 }}>Shared costs & settlement</p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true) }}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--op-accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
        >
          <Plus size={15} /> Add Expense
        </button>
      </div>

      {/* Summary row */}
      {data.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 20 }}>
          {/* Balance verdict */}
          <div style={{ padding: '14px 18px', borderRadius: 10, background: balance.abdelOwes ? 'rgba(255,71,87,0.06)' : 'rgba(0,212,170,0.06)', border: `1px solid ${balance.abdelOwes ? 'rgba(255,71,87,0.2)' : 'rgba(0,212,170,0.2)'}`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--op-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Personal Balance</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--op-text)', fontWeight: 600 }}>{balance.abdelOwes ? 'Abdel' : 'Zakaria'}</span>
                <ArrowRight size={13} color="var(--op-dim)" />
                <span style={{ fontSize: 13, color: 'var(--op-text)', fontWeight: 600 }}>{balance.abdelOwes ? 'Zakaria' : 'Abdel'}</span>
              </div>
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 18, color: balance.abdelOwes ? '#FF4757' : '#00D4AA' }}>
              {formatCurrency(balance.amount)}
            </div>
          </div>

          {/* Company total */}
          <div style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(255,165,2,0.06)', border: '1px solid rgba(255,165,2,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Building2 size={18} color="#FFA502" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--op-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Company Expenses</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 18, color: '#FFA502' }}>{formatCurrency(companyTotal)}</div>
            </div>
          </div>
        </div>
      )}

      {data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--op-dim)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🧾</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--op-muted)', marginBottom: 8 }}>No expenses yet</div>
          <div style={{ fontSize: 13 }}>Track shared costs to calculate who owes who</div>
        </div>
      ) : (
        <div className="op-card" style={{ overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Paid By</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th style={{ textAlign: 'right' }}>Abdel</th>
                <th style={{ textAlign: 'right' }}>Zakaria</th>
                <th style={{ textAlign: 'center' }}>Paid</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map(e => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 500 }}>{e.description}</td>
                  <td style={{ color: 'var(--op-muted)', fontSize: 12 }}>{e.category}</td>
                  <td style={{ color: 'var(--op-muted)', fontSize: 12 }}>{formatDate(e.date)}</td>
                  <td>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      fontSize: 11, fontWeight: 600, color: PAYER_COLORS[e.paid_by],
                      background: `${PAYER_COLORS[e.paid_by]}12`,
                      padding: '2px 8px', borderRadius: 20,
                      border: `1px solid ${PAYER_COLORS[e.paid_by]}25`,
                    }}>
                      {e.paid_by === 'onepeak' && <Building2 size={10} />}
                      {PAYER_LABELS[e.paid_by]}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}>
                    {formatCurrency(e.amount)}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: e.paid_by === 'onepeak' ? 'var(--op-dim)' : 'var(--op-muted)', fontSize: 13 }}>
                    {e.paid_by === 'onepeak' ? '—' : formatCurrency(e.share_abdel)}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: e.paid_by === 'onepeak' ? 'var(--op-dim)' : 'var(--op-muted)', fontSize: 13 }}>
                    {e.paid_by === 'onepeak' ? '—' : formatCurrency(e.share_zakaria)}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      onClick={() => handleTogglePaid(e)}
                      title={e.paid ? 'Paid — click to undo' : 'Mark as paid (deducts from treasury)'}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: e.paid ? '#00D4AA' : 'var(--op-border)',
                        padding: '2px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        transition: 'color 0.15s',
                      }}
                    >
                      {e.paid ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button onClick={() => { setEditing(e); setModalOpen(true) }}
                        style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)' }}>
                        <Pencil size={12} />
                      </button>
                      <button onClick={() => handleDelete(e.id)}
                        style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(255,71,87,0.2)', background: 'transparent', cursor: 'pointer', color: '#FF4757' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="total-row">
                <td colSpan={4} style={{ color: 'var(--op-muted)', fontSize: 12 }}>Totals ({data.length} expenses)</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{formatCurrency(totalAmount)}</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#6C63FF' }}>{formatCurrency(personalExpenses.reduce((s, e) => s + e.share_abdel, 0))}</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#00D4AA' }}>{formatCurrency(personalExpenses.reduce((s, e) => s + e.share_zakaria, 0))}</td>
                <td />
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <ModalForm
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null) }}
        initial={editing
          ? { description: editing.description, paid_by: editing.paid_by, amount: editing.amount, share_abdel: editing.share_abdel, share_zakaria: editing.share_zakaria, category: editing.category, date: editing.date, paid: editing.paid }
          : EMPTY}
        onSave={handleSave}
      />
    </div>
  )
}
