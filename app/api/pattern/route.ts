import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { analyzePatterns, PatternResult } from '@/lib/claude/pattern'
import { Session } from '@/lib/types'

const MIN_SESSIONS = 5

export async function POST(request: Request): Promise<NextResponse<PatternResult | { error: string }>> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let sessionIds: string[] | undefined
  try {
    const body = await request.json()
    sessionIds = body.sessionIds
  } catch {
    // empty body — fall back to all sessions
  }

  let list: Session[]

  if (Array.isArray(sessionIds) && sessionIds.length > 0) {
    const { data } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .in('id', sessionIds)
      .order('created_at', { ascending: false })
    list = data ?? []
  } else {
    const { data } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    list = data ?? []
  }

  if (list.length < MIN_SESSIONS) {
    return NextResponse.json(
      { error: `Need at least ${MIN_SESSIONS} sessions for pattern analysis` },
      { status: 422 }
    )
  }

  let result: PatternResult
  try {
    result = await analyzePatterns(list)
  } catch (err) {
    console.error('Pattern analysis error:', err)
    return NextResponse.json({ error: 'Pattern analysis failed. Please try again.' }, { status: 502 })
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
