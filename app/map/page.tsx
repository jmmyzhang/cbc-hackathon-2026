// app/map/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SensationMap, AnalyzeResponse } from '@/lib/types'
import BodyMap from '@/components/BodyMap/BodyMap'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

export default function MapPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(map: SensationMap) {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(map),
      })

      const data: AnalyzeResponse = await res.json()

      if ('isCrisis' in data) {
        // Safety: redirect to crisis resources page (Phase 3+)
        // For now surface the message inline
        setError(data.message)
        setLoading(false)
        return
      }

      if ('error' in data) {
        setError(data.error)
        setLoading(false)
        return
      }

      // Success — saved to Supabase, navigate to permanent insights page
      router.push(`/insights/${data.sessionId}`)
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70dvh' }}>
        <LoadingSpinner label="Analyzing your sensations…" />
      </div>
    )
  }

  return (
    <div style={{ paddingTop: 12 }}>
      <h1 style={{ fontSize: 18, fontWeight: 600, color: '#253018', textAlign: 'center', margin: '0 0 4px' }}>
        Body Map
      </h1>
      <p style={{ fontSize: 13, textAlign: 'center', color: '#5E6E42', margin: '0 0 12px' }}>
        Tap the regions where you feel something right now.
      </p>

      {error && (
        <div style={{
          margin: '0 20px 16px', padding: 14, borderRadius: 12,
          background: '#FFF3F0', border: '1px solid #C96B3F44',
          fontSize: 13, color: '#253018', lineHeight: 1.5,
        }}>
          {error}
        </div>
      )}

      <BodyMap onSubmit={handleSubmit} />
    </div>
  )
}
