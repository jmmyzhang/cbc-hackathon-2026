'use client'

import Link from 'next/link'
import { ClaudeAnalysisResponse, SensationMap } from '@/lib/types'
import HypothesisCard from './HypothesisCard'

interface Props {
  claudeResponse: ClaudeAnalysisResponse
  sensationMap?: SensationMap
  backHref?: string
  backLabel?: string
}

const REGION_SHORT: Record<string, string> = {
  'head': 'Head', 'neck': 'Neck', 'chest': 'Chest',
  'left-shoulder': 'L. Shoulder', 'right-shoulder': 'R. Shoulder',
  'left-arm': 'L. Arm', 'right-arm': 'R. Arm',
  'stomach': 'Stomach', 'left-hand': 'L. Hand', 'right-hand': 'R. Hand',
  'upper-back': 'Upper Back', 'lower-back': 'Lower Back', 'hips': 'Hips',
  'left-leg': 'L. Leg', 'right-leg': 'R. Leg',
  'left-foot': 'L. Foot', 'right-foot': 'R. Foot',
}

export default function InsightsView({ claudeResponse, sensationMap, backHref, backLabel }: Props) {
  const regionCount = sensationMap?.regions.length ?? 0

  return (
    <div style={{ padding: '4px 20px 32px' }}>

      {/* Back button */}
      {backHref && (
        <Link
          href={backHref}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: '#5E6E42', textDecoration: 'none',
            fontSize: 14, fontWeight: 500, marginBottom: 12,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          {backLabel ?? 'Back'}
        </Link>
      )}

      {/* Header */}
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: '0 0 4px' }}>
        Your insights
      </h1>
      {sensationMap && (
        <p style={{ fontSize: 13, color: '#5E6E42', margin: '0 0 16px' }}>
          {sensationMap.regions.map(r => REGION_SHORT[r.regionId] ?? r.regionId).join(' · ')}
        </p>
      )}

      {/* Claude banner */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: '#FFFFFF', borderRadius: 10, padding: '10px 14px',
        marginBottom: 20, border: '1px solid #C8D4A8',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C96B3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
        </svg>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#C96B3F' }}>
          Claude analyzed {regionCount} body region{regionCount !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Hypothesis cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {claudeResponse.hypotheses.map((h, i) => (
          <HypothesisCard key={i} hypothesis={h} index={i} />
        ))}
      </div>

      {/* Reflection prompt */}
      {claudeResponse.reflection_prompt && (
        <div style={{
          marginTop: 24, padding: 16, borderRadius: 12,
          background: '#F3F6E9', border: '1px solid #C8D4A8',
        }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#8A9A6E', letterSpacing: '0.8px', textTransform: 'uppercase', margin: '0 0 8px' }}>
            Reflect
          </p>
          <p style={{ fontSize: 14, color: '#253018', lineHeight: 1.6, margin: 0 }}>
            {claudeResponse.reflection_prompt}
          </p>
        </div>
      )}

      {/* Medical note */}
      {claudeResponse.medical_note && (
        <p style={{ marginTop: 16, fontSize: 12, color: '#8A9A6E', lineHeight: 1.5 }}>
          {claudeResponse.medical_note}
        </p>
      )}
    </div>
  )
}
