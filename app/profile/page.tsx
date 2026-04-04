import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileStats from '@/components/Profile/ProfileStats'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sessions } = await supabase
    .from('sessions')
    .select('claude_response, user_confirmations, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const allSessions = sessions ?? []

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div style={{ padding: '4px 20px 20px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: '0 0 4px' }}>Profile</h1>
      <p style={{ fontSize: 13, color: '#5E6E42', margin: '0 0 20px' }}>
        {user.email} · {allSessions.length} session{allSessions.length !== 1 ? 's' : ''}
      </p>

      <ProfileStats sessions={allSessions} />

      <form action={signOut}>
        <button
          type="submit"
          style={{
            width: '100%', padding: '14px', borderRadius: 12,
            border: '1px solid #C8D4A8', background: '#FFFFFF',
            color: '#5E6E42', fontSize: 14, fontWeight: 600,
            fontFamily: 'inherit', cursor: 'pointer',
          }}
        >
          Sign out
        </button>
      </form>
    </div>
  )
}
