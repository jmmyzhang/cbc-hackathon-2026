/**
 * Test-only endpoint — seeds a session row in Supabase for E2E result page tests.
 * Only active outside production.
 */
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'
import type { SensationMap, ClaudeAnalysisResponse } from '@/lib/types'

interface Body {
  sensation_map: SensationMap
  claude_response: ClaudeAnalysisResponse
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }

  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body: Body = await request.json()

  const serviceClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data, error } = await serviceClient
    .from('sessions')
    .insert({
      user_id: user.id,
      sensation_map: body.sensation_map,
      claude_response: body.claude_response,
      user_confirmations: {},
    })
    .select('id')
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Insert failed' }, { status: 500 })
  }

  return NextResponse.json({ sessionId: data.id })
}
