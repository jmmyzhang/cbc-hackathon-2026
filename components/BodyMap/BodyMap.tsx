// components/BodyMap/BodyMap.tsx
'use client'

import { useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { BodyRegion, RegionDescriptors, SensationMap } from '@/lib/types'
import BodySilhouette from './BodySilhouette'
import DescriptorPanel from '@/components/Descriptors/DescriptorPanel'

type Props = {
  onSubmit: (map: SensationMap) => void
}

type LastAdded = {
  region: BodyRegion
  prevDescriptors: RegionDescriptors | null
}

export default function BodyMap({ onSubmit }: Props) {
  const [descriptors, setDescriptors] = useState<Map<BodyRegion, RegionDescriptors>>(new Map())
  const [activeRegion, setActiveRegion] = useState<BodyRegion | null>(null)
  const [draft, setDraft] = useState<RegionDescriptors | null>(null)
  const [note, setNote] = useState('')
  const [lastAdded, setLastAdded] = useState<LastAdded | null>(null)
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const filledRegions = new Set(descriptors.keys())

  function handleToggle(region: BodyRegion) {
    if (activeRegion === region) {
      setActiveRegion(null)
      setDraft(null)
    } else {
      setDraft(descriptors.get(region) ?? { regionId: region })
      setActiveRegion(region)
    }
  }

  function handleRemove(region: BodyRegion) {
    setDescriptors(prev => {
      const next = new Map(prev)
      next.delete(region)
      return next
    })
    if (activeRegion === region) {
      setActiveRegion(null)
      setDraft(null)
    }
  }

  function handleDraftChange(category: 'quality' | 'intensity' | 'movement', value: string) {
    setDraft(prev => {
      if (!prev) return prev
      const current = (prev[category] as string[] | undefined) ?? []
      const next = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [category]: next.length > 0 ? next : undefined }
    })
  }

  function handleAdd() {
    if (!activeRegion || !draft) return

    const prev = descriptors.get(activeRegion) ?? null

    setDescriptors(prev => {
      const next = new Map(prev)
      next.set(activeRegion, draft)
      return next
    })

    if (undoTimer.current) clearTimeout(undoTimer.current)
    setLastAdded({ region: activeRegion, prevDescriptors: prev })
    undoTimer.current = setTimeout(() => setLastAdded(null), 3000)

    setActiveRegion(null)
    setDraft(null)
  }

  function handleUndo() {
    if (!lastAdded) return
    if (undoTimer.current) clearTimeout(undoTimer.current)
    setDescriptors(prev => {
      const next = new Map(prev)
      if (lastAdded.prevDescriptors === null) {
        next.delete(lastAdded.region)
      } else {
        next.set(lastAdded.region, lastAdded.prevDescriptors)
      }
      return next
    })
    setLastAdded(null)
  }

  function handleDismiss() {
    setActiveRegion(null)
    setDraft(null)
  }

  function handleSubmit() {
    const map: SensationMap = {
      regions: Array.from(descriptors.values()),
      notes: note.trim() || undefined,
    }
    onSubmit(map)
  }

  const hasRegions = descriptors.size > 0

  return (
    <Box sx={{ pb: 2.5 }}>
      {/* Body silhouettes */}
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', px: 1 }}>
        {(['front', 'back'] as const).map(view => (
          <Box key={view} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, flex: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.disabled' }}>
              {view}
            </Typography>
            <BodySilhouette view={view} selectedRegions={filledRegions} activeRegion={activeRegion} onToggle={handleToggle} onRemove={handleRemove} />
          </Box>
        ))}
      </Box>

      {hasRegions && (
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: 'text.disabled', mt: 0.75, letterSpacing: '0.1px' }}>
          Hold a region to deselect it
        </Typography>
      )}

      {/* Undo pill */}
      <Box sx={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5 }}>
        {lastAdded && (
          <Button
            variant="outlined"
            color="primary"
            size="small"
            onClick={handleUndo}
            sx={{ borderRadius: 999, fontSize: 13, animation: 'slideUp 200ms ease', px: 2.5 }}
          >
            ↩ Undo
          </Button>
        )}
      </Box>

      {/* Note + Analyze */}
      <Box sx={{ px: 2.5, pt: 1 }}>
        <TextField
          fullWidth
          placeholder="Anything else you notice?"
          value={note}
          onChange={e => setNote(e.target.value)}
          size="small"
          sx={{ mb: 1.5 }}
          inputProps={{ 'aria-label': 'Additional notes' }}
        />
        <Button
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          onClick={handleSubmit}
          disabled={!hasRegions}
          sx={{ borderRadius: 3 }}
        >
          Analyze
        </Button>
      </Box>

      <DescriptorPanel
        activeRegion={activeRegion}
        draft={draft}
        onDraftChange={handleDraftChange}
        onAdd={handleAdd}
        onDismiss={handleDismiss}
      />
    </Box>
  )
}
