'use client'

import { useState } from 'react'
import { SensationMap } from '@/lib/types'
import BodyMap from '@/components/BodyMap/BodyMap'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

export default function MapPage() {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (map: SensationMap) => {
    setLoading(true)
    // Phase 3: POST to /api/analyze, redirect to /results/[sessionId]
    console.log('Submitted sensation map:', map)
    setLoading(false)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: 'calc(100dvh - 120px)',
        padding: '0 20px',
      }}
    >
      {/* Header */}
      <div style={{ padding: '4px 0 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: 0 }}>BodyMap</h1>
          <p style={{ fontSize: 13, color: '#5E6E42', margin: '2px 0 0' }}>How are you feeling today?</p>
        </div>
      </div>

      {/* Body map — fills remaining space */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {loading ? (
          <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <LoadingSpinner />
          </div>
        ) : (
          <BodyMap onSubmit={handleSubmit} />
        )}
      </div>
    </div>
  )
}
