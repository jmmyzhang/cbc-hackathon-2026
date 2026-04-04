'use client'

import { useRef } from 'react'
import { BodyRegion, DESCRIPTOR_OPTIONS, RegionDescriptors } from '@/lib/types'
import DescriptorChip from './DescriptorChip'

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

const CATEGORY_LABELS: Record<string, string> = {
  quality: 'Quality',
  intensity: 'Intensity',
  movement: 'Movement',
}

type Props = {
  activeRegion: BodyRegion | null
  draft: RegionDescriptors | null
  onDraftChange: (category: 'quality' | 'intensity' | 'movement', value: string) => void
  onAdd: () => void
  onDismiss: () => void
}

export default function DescriptorPanel({ activeRegion, draft, onDraftChange, onAdd, onDismiss }: Props) {
  const visible = activeRegion !== null
  const startYRef = useRef<number | null>(null)

  const hasAnyDescriptor = draft
    ? (['quality', 'intensity', 'movement'] as const).some(c => (draft[c]?.length ?? 0) > 0)
    : false

  function onHandlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    startYRef.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onHandlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (startYRef.current === null) return
    if (e.clientY - startYRef.current > 50) {
      startYRef.current = null
      onDismiss()
    }
  }

  function onHandlePointerUp() {
    startYRef.current = null
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'calc(86px + env(safe-area-inset-bottom))',
        left: '50%',
        transform: `translate(-50%, ${visible ? '0' : '100%'})`,
        transition: 'transform 300ms ease',
        width: '100%',
        maxWidth: 430,
        background: '#FFFFFF',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.10)',
        maxHeight: '58dvh',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
      }}
      aria-hidden={!visible}
    >
      {/* Drag handle */}
      <div
        style={{ padding: '12px 0 4px', cursor: 'grab', touchAction: 'none', flexShrink: 0 }}
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={onHandlePointerUp}
      >
        <div style={{
          width: 36, height: 4, background: 'rgba(0,0,0,0.15)',
          borderRadius: 2, margin: '0 auto',
        }} />
      </div>

      {activeRegion && draft && (
        <>
          {/* Scrollable content — no scrollbar */}
          <div
            className="no-scrollbar"
            style={{ flex: 1, overflowY: 'auto', padding: '4px 16px 0' }}
          >
            {/* Region name */}
            <div style={{ fontSize: 20, fontWeight: 700, color: '#253018', marginBottom: 16 }}>
              {REGION_LABELS[activeRegion]}
            </div>

            {(['quality', 'intensity', 'movement'] as const).map(category => (
              <div key={category} style={{ marginBottom: 14 }}>
                <div style={{
                  fontSize: 11, fontWeight: 600, color: '#8A9A6E',
                  textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 8,
                }}>
                  {CATEGORY_LABELS[category]}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(DESCRIPTOR_OPTIONS[category] as readonly string[]).map(option => (
                    <DescriptorChip
                      key={option}
                      label={option}
                      selected={(draft[category] ?? []).includes(option)}
                      onToggle={() => onDraftChange(category, option)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Add button — outside scroll, always visible */}
          <div style={{ padding: '12px 16px 16px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={onAdd}
              disabled={!hasAnyDescriptor}
              style={{
                width: '100%', padding: '14px', borderRadius: 12, border: 'none',
                background: hasAnyDescriptor ? '#C96B3F' : '#C8D4A8',
                color: hasAnyDescriptor ? '#FFFFFF' : '#8A9A6E',
                fontSize: 16, fontWeight: 700, fontFamily: 'inherit',
                cursor: hasAnyDescriptor ? 'pointer' : 'not-allowed',
                transition: 'background 0.15s',
              }}
            >
              Add
            </button>
          </div>
        </>
      )}
    </div>
  )
}
