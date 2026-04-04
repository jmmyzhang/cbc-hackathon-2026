'use client'

import { useState } from 'react'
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
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{
          width: 12, height: 8, borderRadius: 2,
          background: i < filled ? '#C96B3F' : '#E8EDD6',
          border: i < filled ? 'none' : '1px solid #C8D4A8',
          flexShrink: 0,
        }} />
      ))}
    </div>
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
    <div style={{ marginBottom: 24 }}>
      {/* Range chips */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {RANGES.map(r => {
          const active = r.key === activeRange
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => setActiveRange(r.key)}
              style={{
                fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 999,
                background: active ? '#C96B3F' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#5E6E42',
                border: `1px solid ${active ? '#C96B3F' : '#C8D4A8'}`,
                cursor: 'pointer',
              }}
            >
              {r.label}
            </button>
          )
        })}
      </div>

      {/* Stats card */}
      <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {stats.length === 0 ? (
          <p style={{ fontSize: 13, color: '#8A9A6E', margin: 0, textAlign: 'center', padding: '8px 0' }}>
            No sessions in this period
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stats.slice(0, 5).map(s => {
              const avg = s.totalScore / s.count
              return (
                <div key={s.emotion}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#253018' }}>{s.emotion}</span>
                    <span style={{ fontSize: 11, color: '#8A9A6E' }}>
                      {avg.toFixed(1)} avg · {s.count} session{s.count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <MiniBoxes score={avg} />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
