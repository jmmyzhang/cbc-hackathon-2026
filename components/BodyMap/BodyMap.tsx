// components/BodyMap/BodyMap.tsx
'use client'

import { useState } from 'react'
import { BodyRegion, DescriptorCategory, RegionDescriptors, SensationMap } from '@/lib/types'
import BodySilhouette from './BodySilhouette'
import DescriptorPanel from '@/components/Descriptors/DescriptorPanel'

type Props = {
  onSubmit: (map: SensationMap) => void
}

export default function BodyMap({ onSubmit }: Props) {
  const [selectedRegions, setSelectedRegions] = useState<Set<BodyRegion>>(new Set())
  const [descriptors, setDescriptors] = useState<Map<BodyRegion, RegionDescriptors>>(new Map())
  const [note, setNote] = useState('')

  function handleToggle(region: BodyRegion) {
    setSelectedRegions(prev => {
      const next = new Set(prev)
      if (next.has(region)) {
        next.delete(region)
      } else {
        next.add(region)
      }
      return next
    })
    setDescriptors(prev => {
      if (!prev.has(region)) return prev
      const next = new Map(prev)
      next.delete(region)
      return next
    })
  }

  function handleDescriptorChange(
    region: BodyRegion,
    category: DescriptorCategory,
    value: string | undefined
  ) {
    setDescriptors(prev => {
      const next = new Map(prev)
      const existing: RegionDescriptors = next.get(region) ?? { regionId: region }
      next.set(region, { ...existing, [category]: value })
      return next
    })
  }

  function handleSubmit() {
    const map: SensationMap = {
      regions: Array.from(selectedRegions).map(r => descriptors.get(r) ?? { regionId: r }),
      notes: note.trim() || undefined,
    }
    onSubmit(map)
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    color: 'rgba(28,28,26,0.4)',
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', padding: '0 8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
          <span style={labelStyle}>Front</span>
          <BodySilhouette view="front" selectedRegions={selectedRegions} onToggle={handleToggle} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
          <span style={labelStyle}>Back</span>
          <BodySilhouette view="back" selectedRegions={selectedRegions} onToggle={handleToggle} />
        </div>
      </div>

      <DescriptorPanel
        selectedRegions={selectedRegions}
        descriptors={descriptors}
        onDescriptorChange={handleDescriptorChange}
        note={note}
        onNoteChange={setNote}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
