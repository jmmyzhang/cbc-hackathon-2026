import { redirect } from 'next/navigation'

export default async function HomePage() {
  // If Supabase is not configured, redirect to map (dev convenience)
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    redirect('/map')
  }

  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/map')
  } else {
    redirect('/login')
  }
}
