import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkForCrisis } from '@/lib/safety'
import { analyzeMap } from '@/lib/claude/analyze'
import { SensationMap, AnalyzeResponse } from '@/lib/types'

export const maxDuration = 60

export async function POST(request: Request): Promise<NextResponse<AnalyzeResponse>> {
  // 1. Auth
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Parse body
  let map: SensationMap
  try {
    map = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  // 3. Safety check — MUST run before Claude
  const crisisText = [
    map.notes ?? '',
    ...map.regions.flatMap(r => [r.quality ?? '', r.movement ?? '']),
  ].join(' ')

  const crisis = checkForCrisis(crisisText)
  if (crisis) return NextResponse.json(crisis)

  // 4. Call Claude
  let claudeResponse
  try {
    claudeResponse = await analyzeMap(map)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('Claude error:', msg)
    return NextResponse.json({ error: `Analysis failed: ${msg}` }, { status: 502 })
  }

  // 5. Save to Supabase
  const { data: session, error: dbError } = await supabase
    .from('sessions')
    .insert({
      user_id: user.id,
      sensation_map: map,
      claude_response: claudeResponse,
      user_confirmations: {},
    })
    .select('id')
    .single()

  if (dbError || !session) {
    console.error('DB error:', dbError)
    return NextResponse.json({ error: 'Failed to save session.' }, { status: 500 })
  }

  // 6. Return
  return NextResponse.json({ sessionId: session.id, claudeResponse })
}
