'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, CreditCard, Users, Receipt, Landmark } from 'lucide-react'

const nav = [
  { href: '/dashboard',     label: 'Home',    icon: LayoutDashboard },
  { href: '/subscriptions', label: 'Subs',    icon: CreditCard },
  { href: '/clients',       label: 'Clients', icon: Users },
  { href: '/expenses',      label: 'Expenses',icon: Receipt },
  { href: '/treasury',      label: 'Treasury',icon: Landmark },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav
      className="md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        background: '#13161F',
        borderTop: '1px solid var(--op-border)',
        display: 'flex',
        zIndex: 50,
      }}
    >
      {nav.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
        return (
          <Link
            key={href}
            href={href}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              color: active ? 'var(--op-accent)' : 'var(--op-dim)',
              fontSize: 10,
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'color 0.15s',
            }}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
