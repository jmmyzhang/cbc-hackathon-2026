'use client'

import { useState, useEffect } from 'react'
import { BodyRegion, DESCRIPTOR_OPTIONS, RegionDescriptors, SensationMap } from '@/lib/types'
import DescriptorChip from './DescriptorChip'

const REGION_LABELS: Record<BodyRegion, string> = {
  'head': 'Head', 'neck': 'Neck', 'chest': 'Chest',
  'left-shoulder': 'L. Shoulder', 'right-shoulder': 'R. Shoulder',
  'left-arm': 'L. Arm', 'right-arm': 'R. Arm',
  'stomach': 'Stomach', 'left-hand': 'L. Hand', 'right-hand': 'R. Hand',
  'upper-back': 'Upper Back', 'hips': 'Hips',
  'left-leg': 'L. Leg', 'right-leg': 'R. Leg',
  'left-foot': 'L. Foot', 'right-foot': 'R. Foot',
}

interface Props {
  selectedRegions: BodyRegion[]
  onSubmit: (map: SensationMap) => void
}

export default function DescriptorPanel({ selectedRegions, onSubmit }: Props) {
  const [activeRegion, setActiveRegion] = useState<BodyRegion>(selectedRegions[0])
  const [descriptors, setDescriptors] = useState<Partial<Record<BodyRegion, RegionDescriptors>>>({})
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!selectedRegions.includes(activeRegion)) {
      setActiveRegion(selectedRegions[0])
    }
  }, [selectedRegions, activeRegion])

  const current = descriptors[activeRegion] ?? { regionId: activeRegion }

  const setField = (field: 'quality' | 'intensity' | 'movement', value: string) => {
    setDescriptors(prev => ({
      ...prev,
      [activeRegion]: {
        ...prev[activeRegion],
        regionId: activeRegion,
        [field]: prev[activeRegion]?.[field] === value ? undefined : value,
      },
    }))
  }

  const handleSubmit = () => {
    const regions = selectedRegions.map(r => descriptors[r] ?? { regionId: r })
    onSubmit({ regions, notes: notes.trim() || undefined })
  }

  if (selectedRegions.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 430,
        background: '#F3F6E9',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -6px 28px rgba(0,0,0,0.12)',
        zIndex: 45,
        maxHeight: '72dvh',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideUp 300ms ease',
      }}
    >
      {/* Drag handle */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: '#C8D4A8' }} />
      </div>

      <div style={{ padding: '0 20px', overflowY: 'auto', flex: 1, paddingBottom: 8 }}>
        {/* Title */}
        <p style={{ fontSize: 17, fontWeight: 700, color: '#253018', margin: '8px 0 12px' }}>
          Describe what you feel
        </p>

        {/* Region tabs */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none' }}>
          {selectedRegions.map(r => (
            <button
              key={r}
              onClick={() => setActiveRegion(r)}
              style={{
                height: 36,
                padding: '0 14px',
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'inherit',
                flexShrink: 0,
                background: r === activeRegion ? '#C96B3F' : '#E0E8CC',
                color: r === activeRegion ? '#FFFFFF' : '#5E6E42',
                minHeight: 36,
                minWidth: 44,
              }}
            >
              {REGION_LABELS[r]}
            </button>
          ))}
        </div>

        {/* Descriptor sections */}
        {(['quality', 'intensity', 'movement'] as const).map(category => (
          <div key={category} style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#8A9A6E', letterSpacing: '0.8px', marginBottom: 8, textTransform: 'uppercase' }}>
              {category}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {DESCRIPTOR_OPTIONS[category].map(opt => (
                <DescriptorChip
                  key={opt}
                  label={opt}
                  selected={current[category] === opt}
                  onToggle={() => setField(category, opt)}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Free text */}
        <input
          type="text"
          placeholder="Anything else you notice?"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          style={{
            width: '100%',
            height: 44,
            padding: '0 14px',
            borderRadius: 10,
            border: '1.5px solid #C8D4A8',
            background: '#FFFFFF',
            fontSize: 14,
            color: '#253018',
            fontFamily: 'inherit',
            outline: 'none',
            boxSizing: 'border-box',
            marginBottom: 16,
          }}
        />
      </div>

      {/* Analyze button */}
      <div style={{ padding: '12px 20px', paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
        <button
          type="button"
          onClick={handleSubmit}
          style={{
            width: '100%',
            height: 52,
            borderRadius: 14,
            border: 'none',
            background: '#C96B3F',
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: 700,
            fontFamily: 'inherit',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            minHeight: 52,
          }}
        >
          ✦ Analyze
        </button>
      </div>
    </div>
  )
}
