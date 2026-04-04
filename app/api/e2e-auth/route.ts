/**
 * Test-only endpoint — signs in a test user and redirects to /map with
 * auth cookies set via the Supabase SSR server client (correct format).
 * Only active outside production.
 */
import { NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const TEST_EMAIL = 'e2e@bodymap.test'
const TEST_PASSWORD = 'e2e-bodymap-test-pw!'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 })
  }

  // Ensure test user exists (admin client, no cookies)
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: { users } } = await admin.auth.admin.listUsers()
  const existing = users.find(u => u.email === TEST_EMAIL)

  if (!existing) {
    const { error } = await admin.auth.admin.createUser({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      email_confirm: true,
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  } else {
    await admin.auth.admin.updateUserById(existing.id, { password: TEST_PASSWORD })
  }

  // Sign in with the SSR client so it sets cookies in the correct format
  const cookieStore = await cookies()
  const response = NextResponse.redirect(new URL('/map', supabaseUrl.replace(supabaseUrl, 'http://localhost:3000')))

  const supabase = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  })

  if (signInError) {
    return NextResponse.json({ error: signInError.message }, { status: 500 })
  }

  return response
}
