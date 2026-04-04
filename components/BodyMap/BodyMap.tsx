// components/BodyMap/BodyMap.tsx
'use client'

import { useState } from 'react'
import { BodyRegion, RegionDescriptors, SensationMap } from '@/lib/types'
import BodySilhouette from './BodySilhouette'
import DescriptorPanel from '@/components/Descriptors/DescriptorPanel'

type Props = {
  onSubmit: (map: SensationMap) => void
}

export default function BodyMap({ onSubmit }: Props) {
  // Confirmed descriptors — a region is "filled" once the user taps Add
  const [descriptors, setDescriptors] = useState<Map<BodyRegion, RegionDescriptors>>(new Map())
  // The region currently open in the sheet
  const [activeRegion, setActiveRegion] = useState<BodyRegion | null>(null)
  // In-progress edits for the active region
  const [draft, setDraft] = useState<RegionDescriptors | null>(null)
  const [note, setNote] = useState('')

  // Filled regions drive the silhouette color
  const filledRegions = new Set(descriptors.keys())

  function handleToggle(region: BodyRegion) {
    if (activeRegion === region) {
      // Tapping the same region again dismisses the sheet
      setActiveRegion(null)
      setDraft(null)
    } else {
      // Open region — preload existing descriptors if any
      setDraft(descriptors.get(region) ?? { regionId: region })
      setActiveRegion(region)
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
    setDescriptors(prev => {
      const next = new Map(prev)
      next.set(activeRegion, draft)
      return next
    })
    setActiveRegion(null)
    setDraft(null)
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
  const labelStyle: React.CSSProperties = {
    fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
    letterSpacing: '0.07em', color: 'rgba(28,28,26,0.4)',
  }

  return (
    <div style={{ paddingBottom: 20 }}>
      {/* Body silhouettes */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', padding: '0 8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
          <span style={labelStyle}>Front</span>
          <BodySilhouette view="front" selectedRegions={filledRegions} onToggle={handleToggle} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
          <span style={labelStyle}>Back</span>
          <BodySilhouette view="back" selectedRegions={filledRegions} onToggle={handleToggle} />
        </div>
      </div>

      {/* Note + Analyze — always visible below the silhouettes */}
      <div style={{ padding: '16px 20px 0' }}>
        <input
          type="text"
          placeholder="Anything else you notice?"
          value={note}
          onChange={e => setNote(e.target.value)}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 10,
            border: '1px solid #C8D4A8', fontSize: 14, fontFamily: 'inherit',
            color: '#253018', background: '#FFFFFF', marginBottom: 12,
            boxSizing: 'border-box', outline: 'none',
          }}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!hasRegions}
          style={{
            width: '100%', padding: '14px', borderRadius: 12, border: 'none',
            background: hasRegions ? '#C96B3F' : '#C8D4A8',
            color: hasRegions ? '#FFFFFF' : '#8A9A6E',
            fontSize: 16, fontWeight: 700, fontFamily: 'inherit',
            cursor: hasRegions ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s',
          }}
        >
          Analyze
        </button>
      </div>

      {/* Per-region descriptor sheet */}
      <DescriptorPanel
        activeRegion={activeRegion}
        draft={draft}
        onDraftChange={handleDraftChange}
        onAdd={handleAdd}
        onDismiss={handleDismiss}
      />
    </div>
  )
}
