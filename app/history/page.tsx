import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import HistoryList from '@/components/History/HistoryList'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list = sessions ?? []

  if (list.length === 0) {
    return (
      <div style={{ padding: '4px 20px 20px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: '0 0 4px' }}>History</h1>
        <p style={{ fontSize: 13, color: '#5E6E42', margin: '0 0 24px' }}>0 sessions</p>
        <div style={{
          marginTop: 48, display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: 12, color: '#8A9A6E', textAlign: 'center',
        }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C8D4A8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" /><path d="M12 7v5l4 2" />
          </svg>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#5E6E42', margin: 0 }}>No sessions yet</p>
          <p style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>
            Complete your first body map check-in to see your history here.
          </p>
          <Link
            href="/map"
            style={{
              marginTop: 8, padding: '12px 28px', borderRadius: 14,
              background: '#C96B3F', color: '#FFFFFF',
              fontSize: 14, fontWeight: 700, textDecoration: 'none',
            }}
          >
            Start a check-in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '4px 20px 20px' }}>
      <HistoryList sessions={list} />
    </div>
  )
}
