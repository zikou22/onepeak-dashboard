'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, CreditCard, ChevronDown, ChevronRight, Calendar, Repeat } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Client } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface ClientPayment {
  id: string
  client_id: string
  amount: number
  date: string
  type: 'monthly' | 'one_shot'
  notes?: string
  created_at?: string
}

const CONTRACT_TYPES = ['Retainer', 'Project', 'One-time', 'Hourly', 'Performance', 'One-shot + Monthly']

const CLIENT_EMPTY: Omit<Client, 'id' | 'created_at'> = {
  name: '',
  status: 'active',
  contract_type: 'Project',
  start_date: new Date().toISOString().split('T')[0],
  total_amount: 0,
  paid_amount: 0,
  monthly_amount: undefined,
  next_payment_date: '',
  notes: '',
}

interface PaymentForm {
  amount: number
  date: string
  type: 'monthly' | 'one_shot'
  notes: string
}

const PAYMENT_EMPTY: PaymentForm = {
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  type: 'one_shot',
  notes: '',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge-${status}`} style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' }}>
      {status}
    </span>
  )
}

const inp = { width: '100%', padding: '9px 12px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'var(--op-bg)', color: 'var(--op-text)', fontSize: 14, outline: 'none', fontFamily: "'Outfit', sans-serif" }
const lbl = { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--op-muted)', marginBottom: 5 } as const

function ClientModal({ open, onClose, initial, onSave }: {
  open: boolean
  onClose: () => void
  initial: Omit<Client, 'id' | 'created_at'>
  onSave: (data: Omit<Client, 'id' | 'created_at'>) => Promise<void>
}) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', maxWidth: 500 }}>
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--op-text)', fontFamily: "'Outfit', sans-serif" }}>
            {(initial as any).id ? 'Edit Client' : 'Add Client'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={lbl}>Client Name</label>
              <input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label style={lbl}>Status</label>
              <select style={inp} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Client['status'] }))}>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Contract Type</label>
              <select style={inp} value={form.contract_type} onChange={e => setForm(f => ({ ...f, contract_type: e.target.value }))}>
                {CONTRACT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Start Date</label>
              <input type="date" style={inp} value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
            </div>
            <div>
              <label style={lbl}>Next Payment</label>
              <input type="date" style={inp} value={form.next_payment_date ?? ''} onChange={e => setForm(f => ({ ...f, next_payment_date: e.target.value }))} />
            </div>
            <div>
              <label style={lbl}>Total Amount (€)</label>
              <input type="number" min="0" step="0.01" style={inp} value={form.total_amount} onChange={e => setForm(f => ({ ...f, total_amount: parseFloat(e.target.value) || 0 }))} required />
            </div>
            <div>
              <label style={lbl}>Paid so far (€)</label>
              <input type="number" min="0" step="0.01" style={inp} value={form.paid_amount} onChange={e => setForm(f => ({ ...f, paid_amount: parseFloat(e.target.value) || 0 }))} />
            </div>
            {(form.contract_type === 'One-shot + Monthly' || form.contract_type === 'Retainer') && (
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={lbl}>
                  Monthly Amount (€)
                  <span style={{ color: 'var(--op-dim)', fontWeight: 400, marginLeft: 6 }}>— recurring rate</span>
                </label>
                <input
                  type="number" min="0" step="0.01" style={inp}
                  value={form.monthly_amount ?? ''}
                  placeholder="e.g. 500"
                  onChange={e => setForm(f => ({ ...f, monthly_amount: e.target.value ? parseFloat(e.target.value) : undefined }))}
                />
              </div>
            )}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={lbl}>Notes</label>
              <textarea style={{ ...inp, resize: 'vertical', minHeight: 60 } as React.CSSProperties} value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'transparent', color: 'var(--op-muted)', fontSize: 13, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ padding: '8px 20px', borderRadius: 7, border: 'none', background: 'var(--op-accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, fontFamily: "'Outfit', sans-serif" }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function PaymentModal({ open, onClose, clientName, onSave }: {
  open: boolean
  onClose: () => void
  clientName: string
  onSave: (data: PaymentForm) => Promise<void>
}) {
  const [form, setForm] = useState(PAYMENT_EMPTY)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
    setForm(PAYMENT_EMPTY)
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', maxWidth: 420 }}>
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--op-text)', fontFamily: "'Outfit', sans-serif" }}>
            Record Payment
          </DialogTitle>
        </DialogHeader>
        <p style={{ fontSize: 13, color: 'var(--op-muted)', marginTop: 2 }}>{clientName}</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
          {/* Type toggle */}
          <div>
            <label style={lbl}>Payment Type</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { value: 'monthly', label: 'Monthly', icon: Repeat },
                { value: 'one_shot', label: 'One-shot', icon: CreditCard },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: value as typeof form.type }))}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: `1px solid ${form.type === value ? 'var(--op-accent)' : 'var(--op-border)'}`,
                    background: form.type === value ? 'var(--op-accent-dim, rgba(108,99,255,0.12))' : 'transparent',
                    color: form.type === value ? 'var(--op-accent)' : 'var(--op-muted)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    fontFamily: "'Outfit', sans-serif",
                    transition: 'all 0.15s',
                  }}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
            {form.type === 'monthly' && (
              <p style={{ fontSize: 11, color: 'var(--op-dim)', marginTop: 6 }}>
                Recurring monthly installment — will be added to paid amount
              </p>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={lbl}>Amount (€)</label>
              <input type="number" min="0.01" step="0.01" style={inp} value={form.amount || ''} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} required autoFocus />
            </div>
            <div>
              <label style={lbl}>Date</label>
              <input type="date" style={inp} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={lbl}>Notes (optional)</label>
              <input style={inp} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Invoice #123, wire transfer…" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid var(--op-border)', background: 'transparent', color: 'var(--op-muted)', fontSize: 13, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>Cancel</button>
            <button type="submit" disabled={saving || form.amount <= 0} style={{ padding: '8px 20px', borderRadius: 7, border: 'none', background: '#00D4AA', color: '#0F1117', fontSize: 13, fontWeight: 700, cursor: (saving || form.amount <= 0) ? 'not-allowed' : 'pointer', opacity: (saving || form.amount <= 0) ? 0.5 : 1, fontFamily: "'Outfit', sans-serif" }}>
              {saving ? 'Saving…' : `Record ${formatCurrency(form.amount)}`}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ClientsClient({
  initialClients,
  initialPayments,
}: {
  initialClients: Client[]
  initialPayments: ClientPayment[]
}) {
  const [clients, setClients] = useState<Client[]>(initialClients)
  const [payments, setPayments] = useState<ClientPayment[]>(initialPayments)
  const [clientModal, setClientModal] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [paymentModal, setPaymentModal] = useState<Client | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const paymentsByClient = useMemo(() => {
    const map: Record<string, ClientPayment[]> = {}
    for (const p of payments) {
      if (!map[p.client_id]) map[p.client_id] = []
      map[p.client_id].push(p)
    }
    return map
  }, [payments])

  const totals = useMemo(() => ({
    total: clients.reduce((s, c) => s + c.total_amount, 0),
    paid: clients.reduce((s, c) => s + c.paid_amount, 0),
    remaining: clients.reduce((s, c) => s + Math.max(0, c.total_amount - c.paid_amount), 0),
  }), [clients])

  async function handleClientSave(form: Omit<Client, 'id' | 'created_at'>) {
    const supabase = createClient()
    if (editing) {
      const { data: updated, error } = await supabase.from('clients').update(form).eq('id', editing.id).select().single()
      if (error) { toast.error('Failed to update: ' + error.message); return }
      setClients(d => d.map(c => c.id === editing.id ? updated : c))
      toast.success('Client updated')
    } else {
      const { data: created, error } = await supabase.from('clients').insert(form).select().single()
      if (error) { toast.error('Failed to create: ' + error.message); return }
      setClients(d => [...d, created])
      toast.success('Client added')
    }
    setClientModal(false)
    setEditing(null)
  }

  async function handleClientDelete(id: string) {
    if (!confirm('Delete this client and all their payments?')) return
    const supabase = createClient()
    const { error } = await supabase.from('clients').delete().eq('id', id)
    if (error) { toast.error('Failed to delete: ' + error.message); return }
    setClients(d => d.filter(c => c.id !== id))
    setPayments(d => d.filter(p => p.client_id !== id))
    toast.success('Client deleted')
  }

  async function handlePaymentSave(form: PaymentForm) {
    if (!paymentModal) return
    const supabase = createClient()

    const { data: newPayment, error: pErr } = await supabase
      .from('client_payments')
      .insert({ client_id: paymentModal.id, ...form })
      .select()
      .single()
    if (pErr) { toast.error('Failed to record payment: ' + pErr.message); return }

    const newPaid = paymentModal.paid_amount + form.amount
    const { data: updatedClient, error: cErr } = await supabase
      .from('clients')
      .update({ paid_amount: newPaid })
      .eq('id', paymentModal.id)
      .select()
      .single()
    if (cErr) { toast.error('Failed to update client balance: ' + cErr.message); return }

    setPayments(d => [newPayment, ...d])
    setClients(d => d.map(c => c.id === paymentModal.id ? updatedClient : c))
    setPaymentModal(null)
    setExpandedId(paymentModal.id)
    toast.success(`${formatCurrency(form.amount)} recorded`)
  }

  async function handlePaymentDelete(payment: ClientPayment) {
    if (!confirm('Remove this payment? Paid amount will be adjusted.')) return
    const supabase = createClient()
    const { error } = await supabase.from('client_payments').delete().eq('id', payment.id)
    if (error) { toast.error('Failed to delete: ' + error.message); return }

    const client = clients.find(c => c.id === payment.client_id)
    if (client) {
      const newPaid = Math.max(0, client.paid_amount - payment.amount)
      const { data: updated } = await supabase.from('clients').update({ paid_amount: newPaid }).eq('id', client.id).select().single()
      if (updated) setClients(d => d.map(c => c.id === client.id ? updated : c))
    }
    setPayments(d => d.filter(p => p.id !== payment.id))
    toast.success('Payment removed')
  }

  return (
    <div className="page-enter" style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--op-text)', letterSpacing: '-0.02em' }}>Clients</h1>
          <p style={{ color: 'var(--op-muted)', fontSize: 14, marginTop: 3 }}>Contracts & payment tracking</p>
        </div>
        <button
          onClick={() => { setEditing(null); setClientModal(true) }}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--op-accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
        >
          <Plus size={15} /> Add Client
        </button>
      </div>

      {clients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--op-dim)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--op-muted)', marginBottom: 8 }}>No clients yet</div>
          <div style={{ fontSize: 13 }}>Add your first client to track payments</div>
        </div>
      ) : (
        <div className="op-card" style={{ overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: 32 }} />
                <th>Client</th>
                <th>Status</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Setup / Total</th>
                <th style={{ textAlign: 'right' }}>Monthly</th>
                <th style={{ textAlign: 'right' }}>Paid</th>
                <th style={{ textAlign: 'right' }}>Remaining</th>
                <th>Next Payment</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => {
                const remaining = c.total_amount - c.paid_amount
                const clientPayments = paymentsByClient[c.id] ?? []
                const isExpanded = expandedId === c.id

                return (
                  <>
                    <tr key={c.id}>
                      {/* Expand toggle */}
                      <td style={{ padding: '12px 8px 12px 14px' }}>
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : c.id)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: clientPayments.length > 0 ? 'var(--op-accent)' : 'var(--op-dim)', display: 'flex', alignItems: 'center', padding: 2 }}
                        >
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        {clientPayments.length > 0 && (
                          <div style={{ fontSize: 11, color: 'var(--op-dim)', marginTop: 2 }}>{clientPayments.length} payment{clientPayments.length !== 1 ? 's' : ''}</div>
                        )}
                      </td>
                      <td><StatusBadge status={c.status} /></td>
                      <td style={{ color: 'var(--op-muted)', fontSize: 12 }}>{c.contract_type}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}>{formatCurrency(c.total_amount)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: c.monthly_amount ? '#6C63FF' : 'var(--op-dim)', fontSize: 13 }}>
                        {c.monthly_amount ? `${formatCurrency(c.monthly_amount)}/mo` : '—'}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#00D4AA' }}>{formatCurrency(c.paid_amount)}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: remaining > 0 ? 700 : 400, color: remaining > 0 ? '#FF4757' : 'var(--op-dim)' }}>
                        {formatCurrency(remaining)}
                      </td>
                      <td style={{ color: c.next_payment_date ? 'var(--op-muted)' : 'var(--op-dim)', fontSize: 13 }}>
                        {c.next_payment_date ? formatDate(c.next_payment_date) : '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => setPaymentModal(c)}
                            title="Record payment"
                            style={{ padding: '5px 9px', borderRadius: 6, border: '1px solid rgba(0,212,170,0.3)', background: 'rgba(0,212,170,0.06)', cursor: 'pointer', color: '#00D4AA', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, fontFamily: "'Outfit', sans-serif" }}
                          >
                            <CreditCard size={12} /> Pay
                          </button>
                          <button onClick={() => { setEditing(c); setClientModal(true) }}
                            style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)' }}>
                            <Pencil size={12} />
                          </button>
                          <button onClick={() => handleClientDelete(c.id)}
                            style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(255,71,87,0.2)', background: 'transparent', cursor: 'pointer', color: '#FF4757' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Payment history row */}
                    {isExpanded && (
                      <tr key={`${c.id}-payments`} style={{ background: 'rgba(108,99,255,0.03)' }}>
                        <td colSpan={10} style={{ padding: '0 14px 12px 42px' }}>
                          {clientPayments.length === 0 ? (
                            <div style={{ fontSize: 12, color: 'var(--op-dim)', padding: '10px 0' }}>No payments recorded yet — click <strong>Pay</strong> to add one.</div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 8 }}>
                              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--op-dim)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4 }}>
                                Payment History
                              </div>
                              {clientPayments.map(p => (
                                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 12px', borderRadius: 7, background: 'var(--op-bg)', border: '1px solid var(--op-border)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    {p.type === 'monthly'
                                      ? <Repeat size={12} color="#6C63FF" />
                                      : <CreditCard size={12} color="#00D4AA" />
                                    }
                                    <span style={{ fontSize: 11, fontWeight: 600, color: p.type === 'monthly' ? '#6C63FF' : '#00D4AA', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                      {p.type === 'monthly' ? 'Monthly' : 'One-shot'}
                                    </span>
                                  </div>
                                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#00D4AA', fontSize: 13 }}>
                                    +{formatCurrency(p.amount)}
                                  </span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--op-dim)' }}>
                                    <Calendar size={11} /> {formatDate(p.date)}
                                  </span>
                                  {p.notes && <span style={{ fontSize: 12, color: 'var(--op-muted)', flex: 1 }}>{p.notes}</span>}
                                  <button
                                    onClick={() => handlePaymentDelete(p)}
                                    style={{ marginLeft: 'auto', padding: '3px 6px', borderRadius: 5, border: '1px solid rgba(255,71,87,0.2)', background: 'transparent', cursor: 'pointer', color: '#FF4757' }}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}

              {/* Totals */}
              <tr className="total-row">
                <td colSpan={4} style={{ color: 'var(--op-muted)', fontSize: 12 }}>Totals ({clients.length} clients)</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}>{formatCurrency(totals.total)}</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#00D4AA' }}>{formatCurrency(totals.paid)}</td>
                <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757', fontWeight: 700 }}>{formatCurrency(totals.remaining)}</td>
                <td colSpan={2} />
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <ClientModal
        open={clientModal}
        onClose={() => { setClientModal(false); setEditing(null) }}
        initial={editing
          ? { name: editing.name, status: editing.status, contract_type: editing.contract_type, start_date: editing.start_date, total_amount: editing.total_amount, paid_amount: editing.paid_amount, monthly_amount: editing.monthly_amount, next_payment_date: editing.next_payment_date, notes: editing.notes }
          : CLIENT_EMPTY}
        onSave={handleClientSave}
      />

      <PaymentModal
        open={!!paymentModal}
        onClose={() => setPaymentModal(null)}
        clientName={paymentModal?.name ?? ''}
        onSave={handlePaymentSave}
      />
    </div>
  )
}
