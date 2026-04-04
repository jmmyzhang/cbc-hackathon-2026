'use client'

import { useRef, useState } from 'react'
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
    <Box sx={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: 20 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const barH = Math.round(4 + (i / 9) * 16)
        const filled = i < score
        return (
          <Box key={i} sx={{
            width: 5, height: barH, borderRadius: '2px', flexShrink: 0,
            bgcolor: filled ? '#D4904A' : '#F0DDD8',
            border: filled ? 'none' : '1px solid #F0DDD8',
          }} />
        )
      })}
    </Box>
  )
}

interface Props {
  session: Session
  isFirst?: boolean
  isLast?: boolean
  onDelete: (id: string) => void
}

export default function SessionCard({ session, isFirst = false, isLast = false, onDelete }: Props) {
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

  const SNAP_WIDTH = 88
  const [offsetX, setOffsetX] = useState(0)
  const [animate, setAnimate] = useState(false)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const didSwipeRef = useRef(false)
  const offsetXRef = useRef(0)

  function handlePointerDown(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId)
    startXRef.current = e.clientX
    didSwipeRef.current = false
    isDraggingRef.current = true
    setAnimate(false)
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDraggingRef.current) return
    const dx = e.clientX - startXRef.current
    if (Math.abs(dx) > 4) didSwipeRef.current = true
    const clamped = Math.max(-SNAP_WIDTH, Math.min(0, dx))
    offsetXRef.current = clamped
    setOffsetX(clamped)
  }

  function handlePointerUp() {
    isDraggingRef.current = false
    setAnimate(true)
    if (offsetXRef.current < -(SNAP_WIDTH / 2)) {
      setOffsetX(-SNAP_WIDTH)
      offsetXRef.current = -SNAP_WIDTH
    } else {
      setOffsetX(0)
      offsetXRef.current = 0
    }
  }

  function handleDeleteClick() {
    onDelete(session.id)
    fetch(`/api/sessions/${session.id}`, { method: 'DELETE' })
  }

  return (
    <Box sx={{ display: 'flex', gap: 0 }}>
      {/* Timeline dot + line */}
      <Box sx={{ width: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <Box sx={{ width: 2, flex: '0 0 22px', bgcolor: isFirst ? 'transparent' : 'divider' }} />
        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#A06030', flexShrink: 0 }} />
        {!isLast && <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', minHeight: 20 }} />}
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, pb: isLast ? 0 : 2.5, pl: 1.5 }}>
        <Typography variant="caption" sx={{ display: 'block', fontWeight: 400, color: 'text.disabled', letterSpacing: '0.6px', mb: 1, mt: 0.5 }}>
          {dayLabel} · {timeLabel}
        </Typography>

        {/* Swipe container */}
        <div
          style={{ position: 'relative', overflow: 'hidden', borderRadius: 16, touchAction: 'pan-y' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Delete button revealed behind card */}
          <div
            onPointerDown={e => e.stopPropagation()}
            style={{
              position: 'absolute', right: 0, top: 0, bottom: 0, width: 88,
              background: '#A84040', display: 'flex', alignItems: 'center',
              justifyContent: 'center', borderRadius: 12,
            }}
          >
            <button
              type="button"
              onClick={handleDeleteClick}
              style={{
                background: 'none', border: 'none', color: '#FAF5F2',
                fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                cursor: 'pointer', width: '100%', height: '100%',
                minHeight: 'unset', minWidth: 'unset',
              }}
            >
              Delete
            </button>
          </div>

          {/* Card — slides left on swipe */}
          <div style={{
            transform: `translateX(${offsetX}px)`,
            transition: animate ? 'transform 200ms ease' : 'none',
          }}>
            <Card>
              <CardActionArea
                component={Link}
                href={`/insights/${session.id}`}
                onClick={(e: React.MouseEvent) => { if (didSwipeRef.current) e.preventDefault() }}
                sx={{ p: 1.75, display: 'flex', flexDirection: 'column', gap: 1.25, alignItems: 'stretch', textAlign: 'left' }}
              >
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
                            height: 22, fontSize: 11, fontWeight: 500,
                            bgcolor: '#F0DDD8',
                            color: '#A06030',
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
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {topHypothesis.emotion}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MiniBoxes score={topScore} />
                      <Typography variant="caption" sx={{ fontWeight: 500, color: '#A06030', minWidth: 28 }}>
                        {topScore}/10
                      </Typography>
                    </Box>
                  </Box>
                ) : (
                  <Typography variant="caption" sx={{ color: 'text.disabled' }}>Tap to view insights →</Typography>
                )}
              </CardActionArea>
            </Card>
          </div>
        </div>
      </Box>
    </Box>
  )
}
