'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Session } from '@/lib/types'

interface Props {
  sessions: Session[]
}

export default function PatternInsight({ sessions }: Props) {
  const [insight, setInsight] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const cacheKey = useMemo(
    () => sessions.map(s => s.id).sort().join(','),
    [sessions]
  )

  useEffect(() => {
    if (sessions.length < 5) {
      setInsight(null)
      setLoading(false)
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setInsight(null)
    setError(false)
    setLoading(true)

    const ids = sessions.map(s => s.id)

    fetch('/api/pattern', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionIds: ids }),
      signal: controller.signal,
    })
      .then(async res => {
        if (!res.ok) throw new Error()
        const data = await res.json()
        setInsight(data.insight)
      })
      .catch(err => {
        if (err.name !== 'AbortError') setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [cacheKey, sessions])

  if (sessions.length < 5 || error) return null
  if (!insight && !loading) return null

  return (
    <Box
      sx={{
        mb: 3,
        p: 0,
        borderRadius: '16px',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #FDF6F0 0%, #FFF8F2 50%, #FDF6F0 100%)',
        border: '1px solid #F0DDD8',
        boxShadow: '0 2px 12px rgba(201, 107, 63, 0.08)',
        position: 'relative',
      }}
    >
      <Box sx={{
        height: 3,
        background: 'linear-gradient(90deg, #C96B3F 0%, #D4904A 60%, #E8C4A0 100%)',
      }} />

      <Box sx={{ p: 2, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <Box sx={{
          width: 36,
          height: 36,
          borderRadius: '10px',
          bgcolor: '#F0DDD8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          mt: 0.25,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C96B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12C2 6.48 6.48 2 12 2s10 4.48 10 10" />
            <path d="M2 12c0 5.52 4.48 10 10 10" />
            <circle cx="12" cy="12" r="3" fill="#C96B3F" fillOpacity="0.2" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: '#C96B3F',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              fontSize: 10.5,
              lineHeight: 1,
              display: 'block',
              mb: 0.75,
            }}
          >
            Pattern detected
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
              <Box sx={{
                width: 14, height: 14, borderRadius: '50%',
                border: '2px solid #F0DDD8',
                borderTopColor: '#C96B3F',
                animation: 'spin 0.8s linear infinite',
                '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
              }} />
              <Typography variant="body2" sx={{ color: '#A06030', fontSize: 13 }}>
                Analyzing your sessions…
              </Typography>
            </Box>
          ) : (
            <Typography
              variant="body2"
              sx={{
                color: '#5E3A20',
                lineHeight: 1.5,
                fontSize: 13.5,
                fontWeight: 450,
              }}
            >
              {insight}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}
