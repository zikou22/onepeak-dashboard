'use client'

import { useRouter } from 'next/navigation'
import { LogOut, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface TopNavProps {
  userEmail?: string
}

function getDisplayName(email?: string) {
  if (!email) return 'User'
  if (email.includes('abdelatif')) return 'Abdellatif'
  if (email.includes('zakaria')) return 'Zakaria'
  return email.split('@')[0]
}

function getInitials(email?: string) {
  const name = getDisplayName(email)
  return name.slice(0, 2).toUpperCase()
}

export function TopNav({ userEmail }: TopNavProps) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.push('/login')
    router.refresh()
  }

  const name = getDisplayName(userEmail)
  const initials = getInitials(userEmail)

  return (
    <header
      style={{
        height: 56,
        borderBottom: '1px solid var(--op-border)',
        background: '#13161F',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        flexShrink: 0,
      }}
    >
      {/* Mobile logo */}
      <div className="md:hidden" style={{ fontWeight: 700, fontSize: 16, color: 'var(--op-text)' }}>
        One Peak
      </div>
      <div className="hidden md:block" />

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--op-accent-dim)',
              border: '1px solid rgba(108,99,255,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--op-accent)',
            }}
          >
            {initials}
          </div>
          <div className="hidden sm:block">
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--op-text)' }}>{name}</div>
            <div style={{ fontSize: 11, color: 'var(--op-dim)' }}>Co-founder</div>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 10px',
            borderRadius: 7,
            border: '1px solid var(--op-border)',
            background: 'transparent',
            color: 'var(--op-muted)',
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            ;(e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,71,87,0.08)'
            ;(e.currentTarget as HTMLButtonElement).style.color = '#FF4757'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,71,87,0.3)'
          }}
          onMouseLeave={e => {
            ;(e.currentTarget as HTMLButtonElement).style.background = 'transparent'
            ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--op-muted)'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--op-border)'
          }}
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  )
}
