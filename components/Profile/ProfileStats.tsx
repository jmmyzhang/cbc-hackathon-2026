'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { ClaudeAnalysisResponse, UserConfirmations } from '@/lib/types'

const CONFIDENCE_DEFAULT: Record<string, number> = { high: 8, medium: 5, low: 3 }

type SessionRow = { claude_response: ClaudeAnalysisResponse; user_confirmations: UserConfirmations; created_at: string }
type EmotionStat = { emotion: string; totalScore: number; count: number; trend: number[] }
type RangeKey = 'today' | 'yesterday' | 'week' | 'month' | '6months' | 'year' | 'all'

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'today',    label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'week',     label: 'Last week' },
  { key: 'month',    label: 'Last month' },
  { key: '6months',  label: 'Past 6 months' },
  { key: 'year',     label: 'Past year' },
  { key: 'all',      label: 'All time' },
]

function getRange(key: RangeKey): { start: Date; end: Date } {
  const now = new Date()
  const today = new Date(now); today.setHours(0, 0, 0, 0)
  switch (key) {
    case 'today':     return { start: today, end: now }
    case 'yesterday': {
      const s = new Date(today); s.setDate(s.getDate() - 1)
      return { start: s, end: today }
    }
    case 'week':      { const s = new Date(now); s.setDate(s.getDate() - 7); return { start: s, end: now } }
    case 'month':     { const s = new Date(now); s.setMonth(s.getMonth() - 1); return { start: s, end: now } }
    case '6months':   { const s = new Date(now); s.setMonth(s.getMonth() - 6); return { start: s, end: now } }
    case 'year':      { const s = new Date(now); s.setFullYear(s.getFullYear() - 1); return { start: s, end: now } }
    case 'all':       return { start: new Date(0), end: now }
  }
}

function computeStats(sessions: SessionRow[]): EmotionStat[] {
  const map = new Map<string, EmotionStat>()
  // sessions arrive newest-first from DB; reverse to build trend oldest→newest
  const chronological = [...sessions].reverse()
  for (const s of chronological) {
    const confirmations = s.user_confirmations ?? {}
    for (const h of s.claude_response?.hypotheses ?? []) {
      const score = confirmations[h.emotion] ?? CONFIDENCE_DEFAULT[h.confidence] ?? 5
      const existing = map.get(h.emotion)
      if (existing) {
        existing.totalScore += score
        existing.count += 1
        existing.trend.push(score)
      } else {
        map.set(h.emotion, { emotion: h.emotion, totalScore: score, count: 1, trend: [score] })
      }
    }
  }
  return [...map.values()].sort((a, b) => (b.totalScore / b.count) - (a.totalScore / a.count))
}

function Sparkline({ values }: { values: number[] }) {
  const W = 180
  const H = 28

  if (values.length === 0) return null

  if (values.length === 1) {
    const y = (1 - values[0] / 10) * 24 + 2
    return (
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        <line x1={0} y1={y} x2={W} y2={y} stroke="#C96B3F" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx={W} cy={y} r={3} fill="#C96B3F" />
      </svg>
    )
  }

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W
    const y = (1 - v / 10) * 24 + 2
    return `${x},${y}`
  })
  const lastY = (1 - values[values.length - 1] / 10) * 24 + 2

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="#C96B3F"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={W} cy={lastY} r={3} fill="#C96B3F" />
    </svg>
  )
}

export default function ProfileStats({ sessions }: { sessions: SessionRow[] }) {
  const [activeRange, setActiveRange] = useState<RangeKey>('all')

  const { start, end } = getRange(activeRange)
  const filtered = sessions.filter(s => {
    const d = new Date(s.created_at)
    return d >= start && d <= end
  })
  const stats = computeStats(filtered)

  return (
    <Box sx={{ mb: 3 }}>
      {/* Range chips */}
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1.75 }}>
        {RANGES.map(r => {
          const active = r.key === activeRange
          return (
            <Chip
              key={r.key}
              label={r.label}
              onClick={() => setActiveRange(r.key)}
              variant={active ? 'filled' : 'outlined'}
              color={active ? 'primary' : 'default'}
              size="small"
              sx={{
                fontWeight: 600, fontSize: 12, borderRadius: 999, height: 30,
                borderColor: active ? 'primary.main' : 'divider',
                color: active ? 'primary.contrastText' : 'text.secondary',
              }}
            />
          )
        })}
      </Box>

      <Card>
        <CardContent sx={{ '&:last-child': { pb: 2 } }}>
          {stats.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.disabled', textAlign: 'center', py: 1 }}>
              No sessions in this period
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {stats.slice(0, 5).map(s => {
                const avg = s.totalScore / s.count
                return (
                  <Box key={s.emotion}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.625 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{s.emotion}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                        {avg.toFixed(1)} avg · {s.count} session{s.count !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                    <Sparkline values={s.trend} />
                  </Box>
                )
              })}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
