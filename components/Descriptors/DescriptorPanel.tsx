'use client'

import { BodyRegion, DescriptorCategory, DESCRIPTOR_OPTIONS, RegionDescriptors } from '@/lib/types'
import DescriptorChip from './DescriptorChip'

type Props = {
  selectedRegions: Set<BodyRegion>
  descriptors: Map<BodyRegion, RegionDescriptors>
  onDescriptorChange: (region: BodyRegion, category: DescriptorCategory, value: string | undefined) => void
  note: string
  onNoteChange: (note: string) => void
  onSubmit: () => void
}

const REGION_LABELS: Record<BodyRegion, string> = {
  'head':           'Head',
  'neck':           'Neck',
  'chest':          'Chest',
  'left-shoulder':  'Left Shoulder',
  'right-shoulder': 'Right Shoulder',
  'left-arm':       'Left Arm',
  'right-arm':      'Right Arm',
  'stomach':        'Stomach',
  'left-hand':      'Left Hand',
  'right-hand':     'Right Hand',
  'upper-back':     'Upper Back',
  'lower-back':     'Lower Back',
  'hips':           'Hips',
  'left-leg':       'Left Leg',
  'right-leg':      'Right Leg',
  'left-foot':      'Left Foot',
  'right-foot':     'Right Foot',
}

const CATEGORIES: DescriptorCategory[] = ['quality', 'intensity', 'movement']

export default function DescriptorPanel({
  selectedRegions,
  descriptors,
  onDescriptorChange,
  note,
  onNoteChange,
  onSubmit,
}: Props) {
  const visible = selectedRegions.size > 0
  const descriptorValues = Array.from(descriptors.values())
  const hasAnyDescriptor = descriptorValues.some(
    d => d.quality || d.intensity || d.movement
  )

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'calc(56px + env(safe-area-inset-bottom))',
        left: '50%',
        transform: `translate(-50%, ${visible ? '0' : '100%'})`,
        transition: 'transform 300ms ease',
        width: '100%',
        maxWidth: 430,
        background: '#fff',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.10)',
        maxHeight: '52dvh',
        overflowY: 'auto',
        zIndex: 40,
      }}
      aria-hidden={!visible}
    >
      {/* drag handle */}
      <div style={{
        width: 32, height: 3,
        background: 'rgba(0,0,0,0.15)',
        borderRadius: 2,
        margin: '12px auto 4px',
      }} />

      <div style={{ padding: '0 16px 16px' }}>
        {Array.from(selectedRegions).map(region => {
          const d: RegionDescriptors = descriptors.get(region) ?? { regionId: region }
          return (
            <div key={region} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1C1C1A', marginBottom: 10 }}>
                {REGION_LABELS[region as BodyRegion]}
              </div>
              {CATEGORIES.map(category => (
                <div key={category} style={{ marginBottom: 10 }}>
                  <div style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: 'rgba(28,28,26,0.5)',
                    textTransform: 'capitalize',
                    marginBottom: 6,
                  }}>
                    {category}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(DESCRIPTOR_OPTIONS[category] as readonly string[]).map(option => (
                      <DescriptorChip
                        key={option}
                        label={option}
                        selected={d[category] === option}
                        onToggle={() =>
                          onDescriptorChange(
                            region,
                            category,
                            d[category] === option ? undefined : option
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        })}

        <input
          type="text"
          placeholder="Anything else you notice?"
          value={note}
          onChange={e => onNoteChange(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid rgba(0,0,0,0.12)',
            fontSize: 14,
            fontFamily: 'inherit',
            color: '#1C1C1A',
            background: '#fff',
            marginBottom: 10,
            boxSizing: 'border-box',
          }}
        />

        <button
          type="button"
          onClick={onSubmit}
          disabled={!hasAnyDescriptor}
          style={{
            width: '100%',
            background: hasAnyDescriptor ? '#1D9E75' : 'rgba(0,0,0,0.10)',
            color: hasAnyDescriptor ? '#fff' : 'rgba(28,28,26,0.3)',
            border: 'none',
            borderRadius: 12,
            padding: '14px',
            fontSize: 16,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: hasAnyDescriptor ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s',
          }}
        >
          Analyze
        </button>
      </div>
    </div>
  )
}
