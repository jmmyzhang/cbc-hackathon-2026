'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ClaudeAnalysisResponse, SensationMap } from '@/lib/types'
import InsightsView from '@/components/Results/InsightsView'

type StoredInsights = {
  claudeResponse: ClaudeAnalysisResponse
  sensationMap: SensationMap
}

export default function InsightsPage() {
  const [data, setData] = useState<StoredInsights | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('latest_insights')
      if (raw) setData(JSON.parse(raw))
    } catch {
      // ignore parse errors
    }
    setReady(true)
  }, [])

  if (!ready) return null

  if (!data) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '70dvh', padding: '0 24px', textAlign: 'center', gap: 16,
      }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C8D4A8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
        </svg>
        <p style={{ fontSize: 16, fontWeight: 600, color: '#253018', margin: 0 }}>
          No insights yet
        </p>
        <p style={{ fontSize: 14, color: '#5E6E42', margin: 0, lineHeight: 1.5 }}>
          Complete a body map check-in and tap Analyze to see your emotional insights here.
        </p>
        <Link
          href="/map"
          style={{
            marginTop: 8, padding: '14px 32px', borderRadius: 14,
            background: '#C96B3F', color: '#FFFFFF',
            fontSize: 15, fontWeight: 700, textDecoration: 'none',
          }}
        >
          Start a check-in
        </Link>
      </div>
    )
  }

  return (
    <InsightsView
      claudeResponse={data.claudeResponse}
      sensationMap={data.sensationMap}
    />
  )
}
