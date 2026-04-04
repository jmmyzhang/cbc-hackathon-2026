'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import React from 'react'

type SessionRow = { created_at: string }

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
// 6 blocks of 4 hours each
const TIME_LABELS = ['12a', '4a', '8a', '12p', '4p', '8p']

function dayIndex(date: Date): number {
  // JS: 0=Sun → remap to Mon=0..Sun=6
  return (date.getDay() + 6) % 7
}

function timeBlock(hour: number): number {
  return Math.floor(hour / 4)
}

// Interpolate from petal (#F0DDD8) to ochre (#A06030)
function heatColor(t: number): string {
  const r = Math.round(240 + (160 - 240) * t)
  const g = Math.round(221 + (96 - 221) * t)
  const b = Math.round(216 + (48 - 216) * t)
  return `rgb(${r},${g},${b})`
}

export default function EmotionHeatmap({ sessions }: { sessions: SessionRow[] }) {
  if (sessions.length === 0) return null

  // grid[day][block] = session count
  const grid: number[][] = Array.from({ length: 7 }, () => Array(6).fill(0))
  for (const s of sessions) {
    const d = new Date(s.created_at)
    grid[dayIndex(d)][timeBlock(d.getHours())]++
  }
  const maxCount = Math.max(1, ...grid.flat())

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        <Typography variant="caption" sx={{
          display: 'block', fontWeight: 700, color: 'text.disabled',
          textTransform: 'uppercase', letterSpacing: '0.6px', mb: 1.5,
        }}>
          When you check in
        </Typography>

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: '28px repeat(6, 1fr)',
          gap: '3px',
        }}>
          {/* Header row */}
          <div />
          {TIME_LABELS.map(label => (
            <Typography key={label} variant="caption" sx={{
              fontSize: 9, color: 'text.disabled', textAlign: 'center',
              lineHeight: 1, pb: '3px',
            }}>
              {label}
            </Typography>
          ))}

          {/* Day rows */}
          {DAYS.map((day, di) => (
            <React.Fragment key={day}>
              <Typography variant="caption" sx={{
                fontSize: 10, color: 'text.secondary', lineHeight: 1,
                display: 'flex', alignItems: 'center',
              }}>
                {day}
              </Typography>
              {grid[di].map((count, ti) => (
                <Box
                  key={ti}
                  sx={{
                    height: 20,
                    borderRadius: '4px',
                    backgroundColor: heatColor(count === 0 ? 0 : Math.max(0.15, count / maxCount)),
                  }}
                />
              ))}
            </React.Fragment>
          ))}
        </Box>

        {/* Legend */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '3px', mt: 1.5, justifyContent: 'flex-end' }}>
          <Typography variant="caption" sx={{ fontSize: 9, color: 'text.disabled', mr: '2px' }}>Less</Typography>
          {[0, 0.25, 0.5, 0.75, 1].map(t => (
            <Box key={t} sx={{ width: 12, height: 12, borderRadius: '3px', backgroundColor: heatColor(t) }} />
          ))}
          <Typography variant="caption" sx={{ fontSize: 9, color: 'text.disabled', ml: '2px' }}>More</Typography>
        </Box>
      </CardContent>
    </Card>
  )
}
