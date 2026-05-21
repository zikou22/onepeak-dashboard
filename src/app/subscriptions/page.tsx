import { createClient } from '@/lib/supabase/server'
import { SubscriptionsClient } from './SubscriptionsClient'

export default async function SubscriptionsPage() {
  const supabase = await createClient()
  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('*')
    .order('owner')
    .order('amount', { ascending: false })

  return <SubscriptionsClient initialData={subscriptions ?? []} />
}
