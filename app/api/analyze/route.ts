import { NextResponse } from 'next/server'

// Phase 3: Full implementation goes here
// Flow: safety check → Claude → Supabase save → return session

export async function POST() {
  return NextResponse.json(
    { error: 'Not implemented yet — coming in Phase 3' },
    { status: 501 }
  )
}
