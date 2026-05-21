import { createClient } from '@/lib/supabase/server'
import { ClientsClient } from './ClientsClient'

export default async function ClientsPage() {
  const supabase = await createClient()
  const [{ data: clients }, { data: payments }] = await Promise.all([
    supabase.from('clients').select('*').order('name'),
    supabase.from('client_payments').select('*').order('date', { ascending: false }),
  ])

  return <ClientsClient initialClients={clients ?? []} initialPayments={payments ?? []} />
}
