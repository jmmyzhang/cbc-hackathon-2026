'use client'

import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined'
import { Session } from '@/lib/types'
import SessionCard from './SessionCard'
import SummarySheet from './SummarySheet'
import PatternInsight from './PatternInsight'

type FilterKey = 'today' | 'yesterday' | 'week' | 'month' | '6months' | 'year'

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'today',    label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'week',     label: 'Past 7 days' },
  { key: 'month',    label: 'Past month' },
  { key: '6months',  label: 'Past 6 months' },
  { key: 'year',     label: 'Past year' },
]

function getThreshold(key: FilterKey): Date {
  const now = new Date()
  switch (key) {
    case 'today':     { const d = new Date(now); d.setHours(0,0,0,0); return d }
    case 'yesterday': { const d = new Date(now); d.setDate(d.getDate()-1); d.setHours(0,0,0,0); return d }
    case 'week':      { const d = new Date(now); d.setDate(d.getDate()-7); return d }
    case 'month':     { const d = new Date(now); d.setMonth(d.getMonth()-1); return d }
    case '6months':   { const d = new Date(now); d.setMonth(d.getMonth()-6); return d }
    case 'year':      { const d = new Date(now); d.setFullYear(d.getFullYear()-1); return d }
  }
}

function filterSessions(sessions: Session[], key: FilterKey): Session[] {
  const threshold = getThreshold(key)
  if (key === 'yesterday') {
    const start = threshold
    const end = new Date(threshold)
    end.setDate(end.getDate() + 1)
    return sessions.filter(s => {
      const d = new Date(s.created_at)
      return d >= start && d < end
    })
  }
  return sessions.filter(s => new Date(s.created_at) >= threshold)
}

interface Props {
  sessions: Session[]
  patternInsight?: string | null
}

export default function HistoryList({ sessions, patternInsight }: Props) {
  const [items, setItems] = useState<Session[]>(sessions)
  const [activeFilter, setActiveFilter] = useState<FilterKey | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)

  function handleDelete(id: string) {
    setItems(prev => prev.filter(s => s.id !== id))
  }

  useEffect(() => {
    const handler = () => setShowScrollTop(window.scrollY > 300)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const displayed = activeFilter ? filterSessions(items, activeFilter) : items

  return (
    <>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: showFilters ? 1.5 : 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.25 }}>History</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {displayed.length} session{displayed.length !== 1 ? 's' : ''}
            {activeFilter && (
              <Box component="span" sx={{ color: 'primary.main' }}>
                {' · '}{FILTERS.find(f => f.key === activeFilter)?.label}
              </Box>
            )}
          </Typography>
        </Box>
        <IconButton
          aria-label="Filter sessions"
          onClick={() => setShowFilters(v => !v)}
          sx={{
            color: showFilters ? 'primary.main' : 'text.disabled',
            bgcolor: showFilters ? '#F0DDD8' : 'transparent',
            border: showFilters ? '1px solid #D4A0A0' : '1px solid transparent',
            borderRadius: '10px',
          }}
        >
          <TuneOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Filter chips */}
      {showFilters && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
          {activeFilter && (
            <Chip
              label="Clear"
              onClick={() => setActiveFilter(null)}
              sx={{
                fontWeight: 500, fontSize: 12,
                bgcolor: '#2C1010', color: '#F0DDD8',
                '&:hover': { bgcolor: '#3D1818' },
                borderRadius: 999,
                '& .MuiChip-label': { px: 1.5 },
              }}
            />
          )}
          {FILTERS.map(f => {
            const active = activeFilter === f.key
            return (
              <Chip
                key={f.key}
                label={f.label}
                onClick={() => setActiveFilter(active ? null : f.key)}
                variant={active ? 'filled' : 'outlined'}
                color={active ? 'primary' : 'default'}
                sx={{
                  fontWeight: 600, fontSize: 12, borderRadius: 999,
                  borderColor: active ? 'primary.main' : 'divider',
                  color: active ? 'primary.contrastText' : 'text.secondary',
                }}
              />
            )
          })}
        </Box>
      )}

      <PatternInsight sessionCount={items.length} initialInsight={patternInsight} />

      {/* Summarize button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <button
          type="button"
          disabled={displayed.length < 2}
          onClick={() => setSummaryOpen(true)}
          style={{
            background: '#F0DDD8',
            border: 'none',
            borderRadius: 999,
            color: displayed.length < 2 ? '#D4A0A0' : '#A06030',
            fontSize: 13,
            fontWeight: 500,
            padding: '8px 16px',
            cursor: displayed.length < 2 ? 'not-allowed' : 'pointer',
            opacity: displayed.length < 2 ? 0.5 : 1,
          }}
        >
          Summarize
        </button>
      </Box>

      {displayed.length === 0 ? (
        <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.disabled', mt: 4 }}>
          No sessions in this period.
        </Typography>
      ) : (
        <Box>
          {displayed.map((session, i) => (
            <SessionCard
              key={session.id}
              session={session}
              isFirst={i === 0}
              isLast={i === displayed.length - 1}
              onDelete={handleDelete}
            />
          ))}
        </Box>
      )}
      {showScrollTop && (
        <button
          type="button"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{
            position: 'fixed',
            bottom: 'calc(100px + env(safe-area-inset-bottom))',
            right: 20,
            width: 44,
            height: 44,
            borderRadius: 999,
            background: '#C96B3F',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(201,107,63,0.4)',
            zIndex: 10,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      )}
      <SummarySheet
        open={summaryOpen}
        sessions={displayed}
        onClose={() => setSummaryOpen(false)}
      />
    </>
  )
}
