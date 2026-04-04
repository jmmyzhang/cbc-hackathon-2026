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

      // Crisis response
      if ('isCrisis' in data && data.isCrisis) {
        router.push('/crisis')
        return
      }

      // API error
      if (!res.ok || 'error' in data) {
        setError('error' in data ? data.error : 'Something went wrong. Please try again.')
        setLoading(false)
        return
      }

      // Success — navigate to results
      if ('sessionId' in data) {
        router.push(`/results/${data.sessionId}`)
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70dvh',
      }}>
        <LoadingSpinner label="Analyzing your sensations…" />
      </div>
    )
  }

  return (
    <div style={{ paddingTop: 12 }}>
      <h1 style={{
        fontSize: 18,
        fontWeight: 600,
        color: '#1C1C1A',
        textAlign: 'center',
        margin: '0 0 4px',
      }}>
        Body Map
      </h1>
      <p style={{
        fontSize: 13,
        textAlign: 'center',
        color: 'rgba(28,28,26,0.6)',
        margin: '0 0 12px',
      }}>
        Tap the regions where you feel something right now.
      </p>

      {error && (
        <p role="alert" style={{
          margin: '0 16px 12px',
          padding: '10px 14px',
          borderRadius: 10,
          background: 'rgba(192,57,43,0.08)',
          color: '#C0392B',
          fontSize: 13,
          textAlign: 'center',
        }}>
          {error}
        </p>
      )}

      <BodyMap onSubmit={handleSubmit} />
    </div>
  )
}
