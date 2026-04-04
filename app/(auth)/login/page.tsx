'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSubmitted(true)
    setLoading(false)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80dvh] px-6">
      {/* Logo / heading */}
      <div className="mb-8 text-center">
        <div
          className="w-16 h-16 rounded-[20px] mx-auto mb-4 flex items-center justify-center text-2xl"
          style={{ backgroundColor: '#1D9E75' }}
          aria-hidden="true"
        >
          🫀
        </div>
        <h1 className="text-2xl font-semibold" style={{ color: '#1C1C1A' }}>
          BodyMap
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'rgba(28,28,26,0.6)' }}>
          Explore body sensations. Understand emotions.
        </p>
      </div>

      {/* Disclaimer — shown on first-ish visit */}
      <div
        className="w-full max-w-sm rounded-[12px] p-4 mb-6 text-xs"
        style={{
          backgroundColor: 'rgba(29,158,117,0.08)',
          border: '1px solid rgba(29,158,117,0.3)',
          color: 'rgba(28,28,26,0.7)',
        }}
      >
        BodyMap helps you explore connections between body sensations and emotions. It is{' '}
        <strong>not a medical or therapeutic tool</strong>. If you&apos;re in crisis,
        please reach out to a professional.
      </div>

      {submitted ? (
        <div className="text-center">
          <div className="text-4xl mb-4" aria-hidden="true">📬</div>
          <h2 className="text-lg font-semibold mb-2">Check your email</h2>
          <p className="text-sm" style={{ color: 'rgba(28,28,26,0.6)' }}>
            We sent a magic link to <strong>{email}</strong>. Tap it to sign in.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <label
            htmlFor="email"
            className="block text-sm font-medium mb-2"
            style={{ color: '#1C1C1A' }}
          >
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 rounded-[12px] text-base outline-none"
            style={{
              border: '1px solid rgba(0,0,0,0.15)',
              backgroundColor: '#fff',
              color: '#1C1C1A',
            }}
            aria-label="Email address"
          />
          {error && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || !email}
            className="mt-4 w-full py-3 rounded-[12px] text-white font-medium text-base transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#1D9E75' }}
            aria-label="Send magic link"
          >
            {loading ? 'Sending…' : 'Send magic link'}
          </button>
        </form>
      )}
    </div>
  )
}
