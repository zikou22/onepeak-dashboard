'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CreditCard,
  Users,
  Receipt,
  Landmark,
  TrendingUp,
} from 'lucide-react'

const nav = [
  { href: '/dashboard',     label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/subscriptions', label: 'Subscriptions',  icon: CreditCard },
  { href: '/clients',       label: 'Clients',        icon: Users },
  { href: '/expenses',      label: 'Expenses',       icon: Receipt },
  { href: '/treasury',      label: 'Treasury',       icon: Landmark },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="hidden md:flex flex-col"
      style={{
        width: 220,
        minHeight: '100vh',
        background: '#13161F',
        borderRight: '1px solid var(--op-border)',
        padding: '0',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '20px 16px 16px',
          borderBottom: '1px solid var(--op-border)',
          marginBottom: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #6C63FF 0%, #9B8FFF 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={16} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em', color: 'var(--op-text)' }}>
              One Peak
            </div>
            <div style={{ fontSize: 11, color: 'var(--op-dim)', marginTop: 1 }}>Finance</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '4px 8px', flex: 1 }}>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--op-dim)', fontWeight: 600, padding: '8px 12px 6px', textTransform: 'uppercase' }}>
          Menu
        </div>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link key={href} href={href} className={`sidebar-link${active ? ' active' : ''}`}>
              <Icon size={16} strokeWidth={2} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--op-border)' }}>
        <div style={{ fontSize: 11, color: 'var(--op-dim)' }}>© 2025 One Peak</div>
      </div>
    </aside>
  )
}
