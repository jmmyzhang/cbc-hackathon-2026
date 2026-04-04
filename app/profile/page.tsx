import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClaudeAnalysisResponse, UserConfirmations } from '@/lib/types'

const CONFIDENCE_DEFAULT: Record<string, number> = { high: 8, medium: 5, low: 3 }

type EmotionStat = { emotion: string; totalScore: number; count: number }

function computeStats(
  sessions: { claude_response: ClaudeAnalysisResponse; user_confirmations: UserConfirmations }[]
): EmotionStat[] {
  const map = new Map<string, EmotionStat>()
  for (const s of sessions) {
    const confirmations = s.user_confirmations ?? {}
    for (const h of s.claude_response?.hypotheses ?? []) {
      const score = confirmations[h.emotion] ?? CONFIDENCE_DEFAULT[h.confidence] ?? 5
      const existing = map.get(h.emotion)
      if (existing) {
        existing.totalScore += score
        existing.count += 1
      } else {
        map.set(h.emotion, { emotion: h.emotion, totalScore: score, count: 1 })
      }
    }
  }
  return [...map.values()].sort((a, b) => (b.totalScore / b.count) - (a.totalScore / a.count))
}

function MiniBoxes({ score }: { score: number }) {
  const filled = Math.round(score)
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{
          width: 12, height: 8, borderRadius: 2,
          background: i < filled ? '#C96B3F' : '#E8EDD6',
          border: i < filled ? 'none' : '1px solid #C8D4A8',
          flexShrink: 0,
        }} />
      ))}
    </div>
  )
}

function StatCard({ title, stats }: { title: string; stats: EmotionStat[] }) {
  if (stats.length === 0) {
    return (
      <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#8A9A6E', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 8px' }}>{title}</p>
        <p style={{ fontSize: 13, color: '#8A9A6E', margin: 0 }}>No sessions yet</p>
      </div>
    )
  }
  return (
    <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
      <p style={{ fontSize: 11, fontWeight: 700, color: '#8A9A6E', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 12px' }}>{title}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {stats.slice(0, 5).map(s => {
          const avg = s.totalScore / s.count
          return (
            <div key={s.emotion}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#253018' }}>{s.emotion}</span>
                <span style={{ fontSize: 11, color: '#8A9A6E' }}>
                  {avg.toFixed(1)} avg · {s.count} session{s.count !== 1 ? 's' : ''}
                </span>
              </div>
              <MiniBoxes score={avg} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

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
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekSessions = allSessions.filter(s => new Date(s.created_at) >= weekAgo)

  const allStats = computeStats(allSessions)
  const weekStats = computeStats(weekSessions)

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div style={{ padding: '4px 20px 20px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: '0 0 4px' }}>Profile</h1>
      <p style={{ fontSize: 13, color: '#5E6E42', margin: '0 0 24px' }}>
        {user.email} · {allSessions.length} session{allSessions.length !== 1 ? 's' : ''}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        <StatCard title="This week" stats={weekStats} />
        <StatCard title="All time" stats={allStats} />
      </div>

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
