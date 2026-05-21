'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Filter } from 'lucide-react'
import { formatCurrency, OWNER_LABELS, CATEGORIES } from '@/lib/utils'
import type { Subscription } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const EMPTY: Omit<Subscription, 'id' | 'created_at'> = {
  name: '',
  category: 'SaaS / Tools',
  owner: 'shared',
  amount: 0,
  billing_day: 1,
  frequency: 'monthly',
  status: 'active',
  notes: '',
}

function Badge({ status }: { status: string }) {
  return (
    <span
      className={`badge-${status}`}
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.03em',
      }}
    >
      {status}
    </span>
  )
}

function ModalForm({
  open,
  onClose,
  initial,
  onSave,
}: {
  open: boolean
  onClose: () => void
  initial: Omit<Subscription, 'id' | 'created_at'>
  onSave: (data: Omit<Subscription, 'id' | 'created_at'>) => Promise<void>
}) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 7,
    border: '1px solid var(--op-border)',
    background: 'var(--op-bg)',
    color: 'var(--op-text)',
    fontSize: 14,
    outline: 'none',
    fontFamily: "'Outfit', sans-serif",
  }

  const labelStyle = { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--op-muted)', marginBottom: 5 }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent style={{ background: 'var(--op-card)', border: '1px solid var(--op-border)', maxWidth: 480 }}>
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--op-text)', fontFamily: "'Outfit', sans-serif" }}>
            {(initial as any).id ? 'Edit Subscription' : 'Add Subscription'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Name</label>
              <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select style={inputStyle} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Owner</label>
              <select style={inputStyle} value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value as Subscription['owner'] }))}>
                <option value="abdel">Abdellatif</option>
                <option value="zakaria">Zakaria</option>
                <option value="shared">Shared</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Amount (€)</label>
              <input type="number" min="0" step="0.01" style={inputStyle} value={form.amount} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} required />
            </div>
            <div>
              <label style={labelStyle}>Billing Day</label>
              <input type="number" min="1" max="31" style={inputStyle} value={form.billing_day} onChange={e => setForm(f => ({ ...f, billing_day: parseInt(e.target.value) || 1 }))} />
            </div>
            <div>
              <label style={labelStyle}>Frequency</label>
              <select style={inputStyle} value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value as Subscription['frequency'] }))}>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={inputStyle} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Subscription['status'] }))}>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Notes</label>
              <textarea
                style={{ ...inputStyle, resize: 'vertical', minHeight: 60 }}
                value={form.notes ?? ''}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              />
            </div>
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

export function SubscriptionsClient({ initialData }: { initialData: Subscription[] }) {
  const [data, setData] = useState<Subscription[]>(initialData)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [filterOwner, setFilterOwner] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const filtered = useMemo(() => {
    return data.filter(s => {
      if (filterOwner !== 'all' && s.owner !== filterOwner) return false
      if (filterStatus !== 'all' && s.status !== filterStatus) return false
      return true
    })
  }, [data, filterOwner, filterStatus])

  const groups = useMemo(() => {
    const g: Record<string, Subscription[]> = { abdel: [], zakaria: [], shared: [] }
    for (const s of filtered) g[s.owner]?.push(s)
    return g
  }, [filtered])

  function monthlyEquiv(s: Subscription) {
    if (s.frequency === 'yearly') return s.amount / 12
    if (s.frequency === 'quarterly') return s.amount / 3
    return s.amount
  }

  const grandTotal = filtered.filter(s => s.status === 'active').reduce((sum, s) => sum + monthlyEquiv(s), 0)

  async function handleSave(form: Omit<Subscription, 'id' | 'created_at'>) {
    const supabase = createClient()
    if (editing) {
      const { data: updated, error } = await supabase.from('subscriptions').update(form).eq('id', editing.id).select().single()
      if (error) { toast.error('Failed to update: ' + error.message); return }
      setData(d => d.map(s => s.id === editing.id ? updated : s))
      toast.success('Subscription updated')
    } else {
      const { data: created, error } = await supabase.from('subscriptions').insert(form).select().single()
      if (error) { toast.error('Failed to create: ' + error.message); return }
      setData(d => [...d, created])
      toast.success('Subscription added')
    }
    setModalOpen(false)
    setEditing(null)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this subscription?')) return
    const supabase = createClient()
    const { error } = await supabase.from('subscriptions').delete().eq('id', id)
    if (error) { toast.error('Failed to delete: ' + error.message); return }
    setData(d => d.filter(s => s.id !== id))
    toast.success('Subscription deleted')
  }

  const selectStyle = {
    padding: '7px 12px',
    borderRadius: 7,
    border: '1px solid var(--op-border)',
    background: 'var(--op-card)',
    color: 'var(--op-text)',
    fontSize: 13,
    outline: 'none',
    cursor: 'pointer',
    fontFamily: "'Outfit', sans-serif",
  }

  const groupLabels: Record<string, string> = {
    abdel: 'Abdellatif — Personal',
    zakaria: 'Zakaria — Personal',
    shared: 'One Peak — Shared',
  }

  return (
    <div className="page-enter" style={{ maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--op-text)', letterSpacing: '-0.02em' }}>Subscriptions</h1>
          <p style={{ color: 'var(--op-muted)', fontSize: 14, marginTop: 3 }}>Recurring costs & services</p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true) }}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--op-accent)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}
        >
          <Plus size={15} /> Add Subscription
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <Filter size={14} color="var(--op-dim)" />
        <select style={selectStyle} value={filterOwner} onChange={e => setFilterOwner(e.target.value)}>
          <option value="all">All owners</option>
          <option value="abdel">Abdellatif</option>
          <option value="zakaria">Zakaria</option>
          <option value="shared">Shared</option>
        </select>
        <select style={selectStyle} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
      </div>

      {/* Tables by group */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {(['abdel', 'zakaria', 'shared'] as const).map(owner => {
          const rows = groups[owner]
          if (rows.length === 0) return null
          const groupTotal = rows.filter(s => s.status === 'active').reduce((sum, s) => sum + monthlyEquiv(s), 0)
          return (
            <div key={owner} className="op-card" style={{ overflow: 'hidden' }}>
              <table>
                <thead>
                  <tr className="group-header">
                    <td colSpan={7} style={{ fontWeight: 700, fontSize: 12, padding: '10px 14px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      {groupLabels[owner]}
                    </td>
                  </tr>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Frequency</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                    <th style={{ textAlign: 'right' }}>Day</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td style={{ color: 'var(--op-muted)', fontSize: 12 }}>{s.category}</td>
                      <td style={{ color: 'var(--op-muted)', fontSize: 12, textTransform: 'capitalize' }}>{s.frequency}</td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757', fontWeight: 600 }}>
                        {formatCurrency(s.amount)}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: 'var(--op-dim)', fontSize: 12 }}>
                        {s.billing_day}
                      </td>
                      <td><Badge status={s.status} /></td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button onClick={() => { setEditing(s); setModalOpen(true) }}
                            style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--op-border)', background: 'transparent', cursor: 'pointer', color: 'var(--op-muted)' }}>
                            <Pencil size={12} />
                          </button>
                          <button onClick={() => handleDelete(s.id)}
                            style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(255,71,87,0.2)', background: 'transparent', cursor: 'pointer', color: '#FF4757' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className="total-row">
                    <td colSpan={3} style={{ color: 'var(--op-muted)', fontSize: 12, fontWeight: 600 }}>Monthly total (active)</td>
                    <td colSpan={4} style={{ textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", color: '#FF4757', fontWeight: 700 }}>
                      {formatCurrency(groupTotal)}/mo
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )
        })}
      </div>

      {/* Grand total */}
      {filtered.length > 0 && (
        <div style={{ marginTop: 16, padding: '14px 20px', background: 'var(--op-card)', border: '1px solid var(--op-border)', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: 'var(--op-text)' }}>Grand Total (active, monthly equiv.)</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 18, color: '#FF4757' }}>{formatCurrency(grandTotal)}/mo</span>
        </div>
      )}

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--op-dim)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--op-muted)', marginBottom: 8 }}>No subscriptions found</div>
          <div style={{ fontSize: 13 }}>Add your first subscription to get started</div>
        </div>
      )}

      <ModalForm
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null) }}
        initial={editing ? { name: editing.name, category: editing.category, owner: editing.owner, amount: editing.amount, billing_day: editing.billing_day, frequency: editing.frequency, status: editing.status, notes: editing.notes } : EMPTY}
        onSave={handleSave}
      />
    </div>
  )
}
