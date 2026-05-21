import { createClient } from '@/lib/supabase/server'
import { Sidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { MobileNav } from './MobileNav'

export async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <TopNav userEmail={user?.email} />
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px',
            paddingBottom: '80px',
          }}
          className="md:pb-6"
        >
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
