// components/BodyMap/BodyMap.tsx
'use client'

import { useRef, useState } from 'react'
import { BodyRegion, RegionDescriptors, SensationMap } from '@/lib/types'
import BodySilhouette from './BodySilhouette'
import DescriptorPanel from '@/components/Descriptors/DescriptorPanel'

type Props = {
  onSubmit: (map: SensationMap) => void
}

type LastAdded = {
  region: BodyRegion
  prevDescriptors: RegionDescriptors | null // null = region was new (not edited)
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
    // Clear sheet if removing the active region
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

    // Set up undo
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
          <BodySilhouette view="front" selectedRegions={filledRegions} activeRegion={activeRegion} onToggle={handleToggle} onRemove={handleRemove} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
          <span style={labelStyle}>Back</span>
          <BodySilhouette view="back" selectedRegions={filledRegions} activeRegion={activeRegion} onToggle={handleToggle} onRemove={handleRemove} />
        </div>
      </div>

      {/* Hold-to-deselect hint — only when at least one region is filled */}
      {hasRegions && (
        <p style={{
          textAlign: 'center', fontSize: 11, color: '#8A9A6E',
          margin: '6px 0 0', letterSpacing: '0.1px',
        }}>
          Hold a region to deselect it
        </p>
      )}

      {/* Undo pill — slides in after Add, auto-dismisses after 3s */}
      <div style={{
        height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: 4,
      }}>
        {lastAdded && (
          <button
            type="button"
            onClick={handleUndo}
            style={{
              padding: '8px 20px', borderRadius: 999, border: '1px solid #C96B3F',
              background: '#FFFFFF', color: '#C96B3F',
              fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              cursor: 'pointer', animation: 'slideUp 200ms ease',
            }}
          >
            ↩ Undo
          </button>
        )}
      </div>

      {/* Note + Analyze */}
      <div style={{ padding: '8px 20px 0' }}>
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
