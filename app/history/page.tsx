import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SessionCard from '@/components/History/SessionCard'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false }) // newest at top

  const list = sessions ?? []

  return (
    <div style={{ padding: '4px 20px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: 0 }}>History</h1>
          <p style={{ fontSize: 13, color: '#5E6E42', margin: '2px 0 0' }}>
            {list.length} session{list.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          aria-label="Filter sessions"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#8A9A6E', padding: 4, minHeight: 44, minWidth: 44,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="21" y1="4" x2="14" y2="4" /><line x1="10" y1="4" x2="3" y2="4" />
            <line x1="21" y1="12" x2="12" y2="12" /><line x1="8" y1="12" x2="3" y2="12" />
            <line x1="21" y1="20" x2="16" y2="20" /><line x1="12" y1="20" x2="3" y2="20" />
            <circle cx="12" cy="4" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="14" cy="20" r="2" />
          </svg>
        </button>
      </div>

      {list.length === 0 ? (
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
      ) : (
        <div>
          {list.map((session, i) => (
            <SessionCard
              key={session.id}
              session={session}
              isFirst={i === 0}
              isLast={i === list.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
