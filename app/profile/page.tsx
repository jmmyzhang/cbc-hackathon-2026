import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-semibold mb-4" style={{ color: '#1C1C1A' }}>
        Profile
      </h1>
      <p className="text-sm mb-6" style={{ color: 'rgba(28,28,26,0.6)' }}>
        Signed in as <strong>{user.email}</strong>
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="w-full py-3 rounded-[12px] text-sm font-medium"
          style={{
            border: '1px solid rgba(0,0,0,0.15)',
            color: '#1C1C1A',
            backgroundColor: 'transparent',
          }}
          aria-label="Sign out of BodyMap"
        >
          Sign out
        </button>
      </form>
    </div>
  )
}
