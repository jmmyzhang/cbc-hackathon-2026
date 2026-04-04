'use client'

import { useRef } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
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
    <Paper
      elevation={0}
      aria-hidden={!visible}
      sx={{
        position: 'fixed',
        bottom: 'calc(86px + env(safe-area-inset-bottom))',
        left: '50%',
        transform: `translate(-50%, ${visible ? '0' : '100%'})`,
        transition: 'transform 300ms ease',
        width: '100%',
        maxWidth: 430,
        backgroundColor: '#FFFFFF',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.10)',
        maxHeight: '58dvh',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Drag handle */}
      <Box
        sx={{ padding: '12px 0 4px', cursor: 'grab', touchAction: 'none', flexShrink: 0 }}
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={onHandlePointerUp}
      >
        <Box sx={{
          width: 36, height: 4, backgroundColor: '#D4A0A0',
          borderRadius: 1, mx: 'auto',
        }} />
      </Box>

      {activeRegion && draft && (
        <>
          {/* Scrollable content */}
          <Box
            className="no-scrollbar"
            sx={{ flex: 1, overflowY: 'auto', padding: '4px 16px 0' }}
          >
            <Typography variant="h6" sx={{ mb: 2, color: '#2C1010', fontWeight: 500 }}>
              {REGION_LABELS[activeRegion]}
            </Typography>

            {(['quality', 'intensity', 'movement'] as const).map(category => (
              <Box key={category} sx={{ mb: 1.75 }}>
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    fontWeight: 400,
                    color: '#D4A0A0',
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    mb: 1,
                  }}
                >
                  {CATEGORY_LABELS[category]}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {(DESCRIPTOR_OPTIONS[category] as readonly string[]).map(option => (
                    <DescriptorChip
                      key={option}
                      label={option}
                      selected={(draft[category] ?? []).includes(option)}
                      onToggle={() => onDraftChange(category, option)}
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>

          {/* Add button */}
          <Box sx={{ padding: '12px 16px 16px', flexShrink: 0 }}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              onClick={onAdd}
              disabled={!hasAnyDescriptor}
              sx={{ borderRadius: 3 }}
            >
              Add
            </Button>
          </Box>
        </>
      )}
    </Paper>
  )
}
