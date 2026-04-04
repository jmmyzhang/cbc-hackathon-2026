'use client'

import { useEffect, useState } from 'react'
import { Session } from '@/lib/types'
import SessionCard from './SessionCard'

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
}

export default function HistoryList({ sessions }: Props) {
  const [items, setItems] = useState<Session[]>(sessions)
  const [activeFilter, setActiveFilter] = useState<FilterKey | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: showFilters ? 12 : 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: 0 }}>History</h1>
          <p style={{ fontSize: 13, color: '#5E6E42', margin: '2px 0 0' }}>
            {displayed.length} session{displayed.length !== 1 ? 's' : ''}
            {activeFilter && <span style={{ color: '#C96B3F' }}> · {FILTERS.find(f => f.key === activeFilter)?.label}</span>}
          </p>
        </div>
        <button
          type="button"
          aria-label="Filter sessions"
          onClick={() => setShowFilters(v => !v)}
          style={{
            background: showFilters ? '#C96B3F18' : 'none',
            border: showFilters ? '1px solid #C96B3F44' : 'none',
            borderRadius: 10,
            cursor: 'pointer',
            color: showFilters ? '#C96B3F' : '#8A9A6E',
            padding: 4, minHeight: 44, minWidth: 44,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="21" y1="4" x2="14" y2="4" /><line x1="10" y1="4" x2="3" y2="4" />
            <line x1="21" y1="12" x2="12" y2="12" /><line x1="8" y1="12" x2="3" y2="12" />
            <line x1="21" y1="20" x2="16" y2="20" /><line x1="12" y1="20" x2="3" y2="20" />
            <circle cx="12" cy="4" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="14" cy="20" r="2" />
          </svg>
        </button>
      </div>

      {/* Filter chips */}
      {showFilters && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {activeFilter && (
            <button
              type="button"
              onClick={() => setActiveFilter(null)}
              style={{
                fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 999,
                background: '#253018', color: '#FFFFFF',
                border: 'none', cursor: 'pointer',
              }}
            >
              Clear
            </button>
          )}
          {FILTERS.map(f => (
            <button
              key={f.key}
              type="button"
              onClick={() => setActiveFilter(activeFilter === f.key ? null : f.key)}
              style={{
                fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 999,
                background: activeFilter === f.key ? '#C96B3F' : '#FFFFFF',
                color: activeFilter === f.key ? '#FFFFFF' : '#5E6E42',
                border: `1px solid ${activeFilter === f.key ? '#C96B3F' : '#C8D4A8'}`,
                cursor: 'pointer',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Session list */}
      {displayed.length === 0 ? (
        <p style={{ textAlign: 'center', fontSize: 14, color: '#8A9A6E', marginTop: 32 }}>
          No sessions in this period.
        </p>
      ) : (
        <div>
          {displayed.map((session, i) => (
            <SessionCard
              key={session.id}
              session={session}
              isFirst={i === 0}
              isLast={i === displayed.length - 1}
              onDelete={handleDelete}
            />
          ))}
        </div>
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
    </>
  )
}
