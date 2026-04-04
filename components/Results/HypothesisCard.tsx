'use client'

import { useState } from 'react'
import { ClaudeHypothesis, ConfidenceLevel } from '@/lib/types'

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  high: 'Strong match',
  medium: 'Medium match',
  low: 'Gentle match',
}

const CONFIDENCE_DEFAULT_SCORE: Record<ConfidenceLevel, number> = {
  high: 8,
  medium: 5,
  low: 3,
}

function BoxRating({ score, onChange }: { score: number; onChange: (n: number) => void }) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'nowrap' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          aria-label={`Rate ${i + 1} out of 10`}
          aria-pressed={i < score}
          style={{
            width: 26,
            height: 20,
            borderRadius: 4,
            border: i < score ? 'none' : '1px solid #C8D4A8',
            background: i < score ? '#C96B3F' : '#EDF0E4',
            cursor: 'pointer',
            padding: 0,
            minHeight: 'unset',
            minWidth: 'unset',
            flexShrink: 0,
            transition: 'background 120ms ease',
          }}
        />
      ))}
    </div>
  )
}

interface Props {
  hypothesis: ClaudeHypothesis
  index: number
}

export default function HypothesisCard({ hypothesis, index }: Props) {
  const [score, setScore] = useState(CONFIDENCE_DEFAULT_SCORE[hypothesis.confidence])

  return (
    <div
      style={{
        background: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: '#C96B3F18',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16,
            }}
          >
            {['🫁', '💫', '🌊', '⚡', '🌿'][index % 5]}
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#253018' }}>
            {hypothesis.emotion}
          </span>
        </div>
        <span
          style={{
            fontSize: 11, fontWeight: 600,
            color: '#C96B3F',
            background: '#C96B3F18',
            padding: '4px 10px',
            borderRadius: 999,
          }}
        >
          {CONFIDENCE_LABEL[hypothesis.confidence]}
        </span>
      </div>

      {/* Explanation */}
      <p style={{ fontSize: 13, color: '#5E6E42', lineHeight: 1.5, margin: 0 }}>
        {hypothesis.explanation}
      </p>

      {/* Divider */}
      <div style={{ height: 1, background: '#E8EDD6' }} />

      {/* Box rating */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, color: '#8A9A6E', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 10 }}>
          How much does this resonate? — {score}/10
        </p>
        <BoxRating score={score} onChange={setScore} />
      </div>
    </div>
  )
}
