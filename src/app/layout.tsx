import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

export const metadata: Metadata = {
  title: 'One Peak — Dashboard',
  description: 'Financial dashboard for One Peak agency',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased" style={{ background: 'var(--op-bg)', color: 'var(--op-text)' }}>
        {children}
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: 'var(--op-card)',
              border: '1px solid var(--op-border)',
              color: 'var(--op-text)',
              fontFamily: "'Outfit', sans-serif",
            },
          }}
        />
      </body>
    </html>
  )
}
