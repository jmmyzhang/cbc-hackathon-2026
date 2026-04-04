import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { analyzePatterns, PatternResult } from '@/lib/claude/pattern'
import { Session } from '@/lib/types'

const MIN_SESSIONS = 5
const STALENESS_HOURS = 24

export async function POST(): Promise<NextResponse<PatternResult | { error: string }>> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const list: Session[] = sessions ?? []

  if (list.length < MIN_SESSIONS) {
    return NextResponse.json(
      { error: `Need at least ${MIN_SESSIONS} sessions for pattern analysis` },
      { status: 422 }
    )
  }

  const { data: existing } = await supabase
    .from('patterns')
    .select('*')
    .eq('user_id', user.id)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single()

  if (existing) {
    const age = Date.now() - new Date(existing.generated_at).getTime()
    const staleMs = STALENESS_HOURS * 60 * 60 * 1000
    if (age < staleMs) {
      return NextResponse.json({
        insight: existing.insight,
        sessions_referenced: existing.sessions_referenced,
      })
    }
  }

  let result: PatternResult
  try {
    result = await analyzePatterns(list)
  } catch (err) {
    console.error('Pattern analysis error:', err)
    return NextResponse.json({ error: 'Pattern analysis failed — please try again.' }, { status: 502 })
  }

  const { error: dbError } = await supabase
    .from('patterns')
    .insert({
      user_id: user.id,
      insight: result.insight,
      sessions_referenced: result.sessions_referenced,
    })

  if (dbError) {
    console.error('Pattern save error:', dbError)
  }

  return NextResponse.json(result)
}
