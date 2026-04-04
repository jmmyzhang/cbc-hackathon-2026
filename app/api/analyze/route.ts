import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { checkForCrisis, CRISIS_RESPONSE } from '@/lib/safety'
import { analyzeSensations } from '@/lib/claude/analyze'
import type { SensationMap } from '@/lib/types'

export async function POST(request: Request) {
  // 1. Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Parse + validate body
  let map: SensationMap
  try {
    map = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!map.regions || !Array.isArray(map.regions) || map.regions.length === 0) {
    return NextResponse.json({ error: 'No regions provided' }, { status: 400 })
  }

  // 3. Crisis check — MUST run before Claude, no exceptions
  const textToCheck = map.notes ?? ''
  if (checkForCrisis(textToCheck)) {
    return NextResponse.json(CRISIS_RESPONSE, { status: 200 })
  }

  // 4. Call Claude
  let claudeResponse
  try {
    claudeResponse = await analyzeSensations(map)
  } catch (err) {
    console.error('Claude analysis failed:', err)
    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 502 }
    )
  }

  // 5. Save session to Supabase (service client bypasses RLS for insert)
  const serviceClient = await createServiceClient()
  const { data: session, error: dbError } = await serviceClient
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
    console.error('Supabase insert failed:', dbError)
    return NextResponse.json(
      { error: 'Failed to save session. Please try again.' },
      { status: 500 }
    )
  }

  // 6. Return session ID + Claude response
  return NextResponse.json({
    sessionId: session.id,
    claudeResponse,
  })
}
