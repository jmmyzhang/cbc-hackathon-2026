'use client'

import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Session, SummaryStats } from '@/lib/types'

const REGION_SHORT: Record<string, string> = {
  'head': 'Head', 'neck': 'Neck', 'chest': 'Chest',
  'left-shoulder': 'L. Shoulder', 'right-shoulder': 'R. Shoulder',
  'left-arm': 'L. Arm', 'right-arm': 'R. Arm',
  'stomach': 'Stomach', 'left-hand': 'L. Hand', 'right-hand': 'R. Hand',
  'upper-back': 'Upper Back', 'lower-back': 'Lower Back', 'hips': 'Hips',
  'left-leg': 'L. Leg', 'right-leg': 'R. Leg',
  'left-foot': 'L. Foot', 'right-foot': 'R. Foot',
}

interface SummaryData {
  stats: SummaryStats
  narrative: string
}

interface Props {
  open: boolean
  sessions: Session[]
  onClose: () => void
}

async function fetchSummaryData(sessions: Session[]): Promise<SummaryData> {
  const res = await fetch('/api/summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessions }),
  })
  const json = await res.json()
  if (json.error) {
    if (json.error === 'crisis') throw new Error('Please reach out to a crisis resource if you need support.')
    throw new Error(json.error)
  }
  return json as SummaryData
}

export default function SummarySheet({ open, sessions, onClose }: Props) {
  const [data, setData] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const startYRef = useRef<number | null>(null)
  const sessionsRef = useRef(sessions)
  sessionsRef.current = sessions

  function load() {
    setData(null)
    setError(null)
    setLoading(true)
    fetchSummaryData(sessionsRef.current)
      .then(setData)
      .catch((err: Error) => setError(err.message ?? 'Something went wrong'))
      .finally(() => setLoading(false))
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) load() }, [open])

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    startYRef.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (startYRef.current === null) return
    if (e.clientY - startYRef.current > 50) {
      startYRef.current = null
      onClose()
    }
  }

  function handlePointerUp() {
    startYRef.current = null
  }

  const sortedDates = [...sessions].sort((a, b) => a.created_at.localeCompare(b.created_at))
  const fromLabel = sortedDates.length > 0
    ? new Date(sortedDates[0].created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : ''
  const toLabel = sortedDates.length > 0
    ? new Date(sortedDates[sortedDates.length - 1].created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : ''
  const dateRange = fromLabel === toLabel ? fromLabel : `${fromLabel} – ${toLabel}`

  return (
    <Paper
      elevation={0}
      aria-hidden={!open}
      sx={{
        position: 'fixed',
        bottom: 'calc(86px + env(safe-area-inset-bottom))',
        left: '50%',
        transform: `translate(-50%, ${open ? '0' : '100%'})`,
        transition: 'transform 300ms ease',
        width: '100%',
        maxWidth: 430,
        backgroundColor: '#FFFFFF',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.10)',
        maxHeight: '70dvh',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Drag handle */}
      <Box
        sx={{ padding: '12px 0 4px', cursor: 'grab', touchAction: 'none', flexShrink: 0 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Box sx={{ width: 36, height: 4, backgroundColor: '#D4A0A0', borderRadius: 1, mx: 'auto' }} />
      </Box>

      {/* Header */}
      <Box sx={{ px: 2, pb: 1.25, flexShrink: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#2C1010' }}>
          Summary · {sessions.length} session{sessions.length !== 1 ? 's' : ''}
          {dateRange ? ` · ${dateRange}` : ''}
        </Typography>
      </Box>

      {/* Scrollable content */}
      <Box className="no-scrollbar" sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} sx={{ color: '#A06030' }} />
          </Box>
        )}

        {!loading && error && (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography variant="body2" sx={{ color: '#A84040', mb: 1.5 }}>{error}</Typography>
            <button
              type="button"
              onClick={load}
              style={{
                background: '#F0DDD8', border: 'none', borderRadius: 8,
                color: '#A06030', fontSize: 13, fontWeight: 500,
                padding: '8px 16px', cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </Box>
        )}

        {!loading && data && (
          <>
            {/* Top emotions */}
            {data.stats.topEmotions.length > 0 && (
              <>
                <Typography variant="caption" sx={{ display: 'block', color: '#D4A0A0', textTransform: 'uppercase', letterSpacing: '0.6px', mb: 1 }}>
                  Top Emotions
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
                  {data.stats.topEmotions.map(e => (
                    <Box key={e.emotion} sx={{ bgcolor: '#FAF5F2', borderRadius: 2, p: 1.25 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: '#2C1010', mb: 0.25 }}>
                        {e.emotion}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#A06030', fontWeight: 600 }}>
                        {e.avgScore}/10
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', ml: 0.75 }}>
                        · {e.count}×
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </>
            )}

            {/* Top regions */}
            {data.stats.topRegions.length > 0 && (
              <>
                <Typography variant="caption" sx={{ display: 'block', color: '#D4A0A0', textTransform: 'uppercase', letterSpacing: '0.6px', mb: 1 }}>
                  Body Areas
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
                  {data.stats.topRegions.map(r => (
                    <Box key={r.regionId} sx={{ bgcolor: '#FAF5F2', borderRadius: 2, p: 1.25 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: '#2C1010', mb: 0.25 }}>
                        {REGION_SHORT[r.regionId] ?? r.regionId}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                        {r.count} session{r.count !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </>
            )}

            <Divider sx={{ mb: 2 }} />

            {/* Claude narrative */}
            <Typography variant="body2" sx={{ color: '#5C2A2A', fontStyle: 'italic', lineHeight: 1.6 }}>
              {data.narrative}
            </Typography>
          </>
        )}
      </Box>
    </Paper>
  )
}
