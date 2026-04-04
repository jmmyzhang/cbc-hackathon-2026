'use client'

import Link from 'next/link'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import { Session } from '@/lib/types'

const REGION_SHORT: Record<string, string> = {
  'head': 'Head', 'neck': 'Neck', 'chest': 'Chest',
  'left-shoulder': 'L. Shoulder', 'right-shoulder': 'R. Shoulder',
  'left-arm': 'L. Arm', 'right-arm': 'R. Arm',
  'stomach': 'Stomach', 'left-hand': 'L. Hand', 'right-hand': 'R. Hand',
  'upper-back': 'Upper Back', 'lower-back': 'Lower Back', 'hips': 'Hips',
  'left-leg': 'L. Leg', 'right-leg': 'R. Leg',
  'left-foot': 'L. Foot', 'right-foot': 'R. Foot',
}

function MiniBoxes({ score }: { score: number }) {
  return (
    <Box sx={{ display: 'flex', gap: '3px' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} sx={{
          width: 14, height: 10, borderRadius: '2px',
          background: i < score ? 'primary.main' : '#EDF0E4',
          bgcolor: i < score ? 'primary.main' : '#EDF0E4',
          border: i < score ? 'none' : '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }} />
      ))}
    </Box>
  )
}

interface Props {
  session: Session
  isFirst?: boolean
  isLast?: boolean
}

export default function SessionCard({ session, isFirst = false, isLast = false }: Props) {
  const date = new Date(session.created_at)
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)

  const isToday = date.toDateString() === now.toDateString()
  const isYesterday = date.toDateString() === yesterday.toDateString()
  const dayLabel = isToday ? 'TODAY' : isYesterday ? 'YESTERDAY'
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
  const timeLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  const regions = session.sensation_map.regions
  const visibleRegions = regions.slice(0, 3)
  const extraCount = regions.length - 3

  const confirmations = session.user_confirmations ?? {}
  const hypotheses = session.claude_response?.hypotheses ?? []
  const CONFIDENCE_DEFAULT: Record<string, number> = { high: 8, medium: 5, low: 3 }
  const topHypothesis = hypotheses.length > 0
    ? hypotheses.reduce((best, h) => {
        const bScore = confirmations[best.emotion] ?? CONFIDENCE_DEFAULT[best.confidence] ?? 5
        const hScore = confirmations[h.emotion] ?? CONFIDENCE_DEFAULT[h.confidence] ?? 5
        return hScore > bScore ? h : best
      })
    : null
  const topScore = topHypothesis
    ? (confirmations[topHypothesis.emotion] ?? CONFIDENCE_DEFAULT[topHypothesis.confidence] ?? 5)
    : 0

  return (
    <Box sx={{ display: 'flex', gap: 0 }}>
      {/* Timeline dot + line */}
      <Box sx={{ width: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <Box sx={{ width: 2, flex: '0 0 22px', bgcolor: isFirst ? 'transparent' : 'divider' }} />
        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }} />
        {!isLast && <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', minHeight: 20 }} />}
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, pb: isLast ? 0 : 2.5, pl: 1.5 }}>
        <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'text.disabled', letterSpacing: '0.6px', mb: 1, mt: 0.5 }}>
          {dayLabel} · {timeLabel}
        </Typography>

        <Card>
          <CardActionArea component={Link} href={`/insights/${session.id}`} sx={{ p: 1.75, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {/* Region pills */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.625 }}>
              {visibleRegions.map(r => {
                const parts = [
                  ...(Array.isArray(r.quality) ? r.quality : r.quality ? [r.quality] : []),
                  ...(Array.isArray(r.intensity) ? r.intensity : r.intensity ? [r.intensity] : []),
                  ...(Array.isArray(r.movement) ? r.movement : r.movement ? [r.movement] : []),
                ]
                return (
                  <Box key={r.regionId} sx={{ display: 'flex', alignItems: 'center', gap: 0.875, flexWrap: 'wrap' }}>
                    <Chip
                      label={REGION_SHORT[r.regionId] ?? r.regionId}
                      size="small"
                      sx={{
                        height: 22, fontSize: 11, fontWeight: 600,
                        bgcolor: 'rgba(201,107,63,0.09)',
                        color: 'primary.main',
                        borderRadius: 999,
                        '& .MuiChip-label': { px: 1.125 },
                      }}
                    />
                    {parts.length > 0 && (
                      <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                        {parts.join(' · ')}
                      </Typography>
                    )}
                  </Box>
                )
              })}
              {extraCount > 0 && (
                <Typography variant="caption" sx={{ color: 'text.disabled', pl: 0.25 }}>+{extraCount} more</Typography>
              )}
            </Box>

            <Divider />

            {topHypothesis ? (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {topHypothesis.emotion}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MiniBoxes score={topScore} />
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', minWidth: 28 }}>
                    {topScore}/10
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>Tap to view insights →</Typography>
            )}
          </CardActionArea>
        </Card>
      </Box>
    </Box>
  )
}
