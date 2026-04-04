import Link from 'next/link'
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
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{
          width: 14, height: 10, borderRadius: 2,
          background: i < score ? '#C96B3F' : '#EDF0E4',
          border: i < score ? 'none' : '1px solid #C8D4A8',
          flexShrink: 0,
        }} />
      ))}
    </div>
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
  const topDescriptors = regions.flatMap(r => [r.quality, r.intensity].filter(Boolean)).slice(0, 3)
  const topHypothesis = session.claude_response?.hypotheses?.[0]
  const topScore = topHypothesis?.confidence === 'high' ? 8 : topHypothesis?.confidence === 'medium' ? 5 : 3

  return (
    <div style={{ display: 'flex', gap: 0 }}>
      {/* Timeline line + dot */}
      <div style={{ width: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        {/* Line above dot — hidden for the first (newest) node */}
        <div style={{ width: 2, flex: '0 0 22px', background: isFirst ? 'transparent' : '#C8D4A8' }} />
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#C96B3F', flexShrink: 0 }} />
        {/* Line below dot — hidden for the last (oldest) node */}
        {!isLast && <div style={{ width: 2, flex: 1, background: '#C8D4A8', minHeight: 20 }} />}
      </div>

      {/* Content */}
      <div style={{ flex: 1, paddingBottom: isLast ? 0 : 20, paddingLeft: 12 }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: '#8A9A6E', letterSpacing: '0.6px', marginBottom: 8, marginTop: 4 }}>
          {dayLabel} · {timeLabel}
        </p>

        {/* Card — clickable, links to insights detail */}
        <Link
          href={`/insights/${session.id}`}
          style={{ textDecoration: 'none', display: 'block' }}
        >
          <div style={{
            background: '#FFFFFF', borderRadius: 12, padding: 14,
            display: 'flex', flexDirection: 'column', gap: 10,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            cursor: 'pointer',
            transition: 'box-shadow 150ms ease',
          }}>
            {/* Region pills + descriptors */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {visibleRegions.map(r => (
                <span key={r.regionId} style={{
                  fontSize: 11, fontWeight: 600, color: '#C96B3F',
                  background: '#C96B3F18', padding: '3px 10px', borderRadius: 999,
                }}>
                  {REGION_SHORT[r.regionId] ?? r.regionId}
                </span>
              ))}
              {extraCount > 0 && (
                <span style={{ fontSize: 11, color: '#8A9A6E' }}>+{extraCount} more</span>
              )}
              {topDescriptors.length > 0 && (
                <span style={{ fontSize: 11, color: '#8A9A6E' }}>
                  {topDescriptors.join(' · ')}
                </span>
              )}
            </div>

            <div style={{ height: 1, background: '#E8EDD6' }} />

            {/* Top match + mini boxes */}
            {topHypothesis ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#253018' }}>
                  {topHypothesis.emotion}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MiniBoxes score={topScore} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#C96B3F', minWidth: 28 }}>
                    {topScore}/10
                  </span>
                </div>
              </div>
            ) : (
              <span style={{ fontSize: 12, color: '#8A9A6E' }}>Tap to view insights →</span>
            )}
          </div>
        </Link>
      </div>
    </div>
  )
}
