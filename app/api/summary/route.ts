import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkForCrisis } from '@/lib/safety'
import { computeStats, generateSummaryNarrative } from '@/lib/claude/summary'
import { Session, SummaryResponse } from '@/lib/types'

export async function POST(request: Request): Promise<NextResponse<SummaryResponse | { error: string }>> {
  // 1. Auth
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Parse body
  let sessions: Session[]
  try {
    const body = await request.json()
    sessions = body.sessions
    if (!Array.isArray(sessions) || sessions.length < 2) {
      return NextResponse.json({ error: 'At least 2 sessions required' }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  // 3. Safety check on emotion names (MUST run before Claude)
  const emotionText = sessions
    .flatMap(s => s.claude_response?.hypotheses?.map(h => h.emotion) ?? [])
    .join(' ')
  const crisis = checkForCrisis(emotionText)
  if (crisis) {
    return NextResponse.json({ error: 'crisis' }, { status: 200 })
  }

  // 4. Compute stats
  const stats = computeStats(sessions)

  // 5. Generate narrative
  let narrative: string
  try {
    narrative = await generateSummaryNarrative(stats)
  } catch (err) {
    console.error('Summary narrative error:', err)
    return NextResponse.json({ error: 'Failed to generate summary — please try again.' }, { status: 502 })
  }

  return NextResponse.json({ stats, narrative })
}
