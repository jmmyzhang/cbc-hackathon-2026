// app/map/page.tsx
'use client'

import { useState } from 'react'
import { SensationMap } from '@/lib/types'
import BodyMap from '@/components/BodyMap/BodyMap'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

export default function MapPage() {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(map: SensationMap) {
    setLoading(true)
    console.log('SensationMap:', JSON.stringify(map, null, 2))
    // Phase 3: replace with POST /api/analyze then router.push(`/results/${sessionId}`)
    await new Promise<void>(r => setTimeout(r, 500))
    setLoading(false)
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
      <BodyMap onSubmit={handleSubmit} />
    </div>
  )
}
