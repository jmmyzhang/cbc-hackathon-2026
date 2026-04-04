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
type EmotionStat = { emotion: string; totalScore: number; count: number }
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
  for (const s of sessions) {
    const confirmations = s.user_confirmations ?? {}
    for (const h of s.claude_response?.hypotheses ?? []) {
      const score = confirmations[h.emotion] ?? CONFIDENCE_DEFAULT[h.confidence] ?? 5
      const existing = map.get(h.emotion)
      if (existing) { existing.totalScore += score; existing.count += 1 }
      else map.set(h.emotion, { emotion: h.emotion, totalScore: score, count: 1 })
    }
  }
  return [...map.values()].sort((a, b) => (b.totalScore / b.count) - (a.totalScore / a.count))
}

function MiniBoxes({ score }: { score: number }) {
  const filled = Math.round(score)
  return (
    <Box sx={{ display: 'flex', gap: '2px' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} sx={{
          width: 12, height: 8, borderRadius: '2px',
          bgcolor: i < filled ? 'primary.main' : '#E8EDD6',
          border: i < filled ? 'none' : '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }} />
      ))}
    </Box>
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
                    <MiniBoxes score={avg} />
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
