// components/BodyMap/BodySilhouette.tsx
'use client'

import { BodyRegion } from '@/lib/types'

type Props = {
  view: 'front' | 'back'
  selectedRegions: Set<BodyRegion>
  onToggle: (region: BodyRegion) => void
}

type EllipseDef = {
  frontId: BodyRegion
  backId: BodyRegion
  type: 'ellipse'
  cx: number
  cy: number
  rx: number
  ry: number
}

type PathDef = {
  frontId: BodyRegion
  backId: BodyRegion
  type: 'path'
  d: string
}

type RegionDef = EllipseDef | PathDef

// All paths use viewBox "0 0 120 298".
// backId is the region ID assigned when view="back" — left/right are mirrored,
// chest→upper-back, stomach→lower-back.
const REGIONS: RegionDef[] = [
  { frontId: 'head',           backId: 'head',           type: 'ellipse', cx: 60, cy: 23, rx: 16, ry: 18 },
  { frontId: 'neck',           backId: 'neck',           type: 'path', d: 'M54,41 C53,46 53,51 53,55 C54,58 57,59 60,59 C63,59 66,58 67,55 C67,51 67,46 66,41 Z' },
  { frontId: 'left-shoulder',  backId: 'right-shoulder', type: 'path', d: 'M40,61 C33,61 20,65 14,73 C10,79 10,86 10,93 L27,93 L40,93 Z' },
  { frontId: 'right-shoulder', backId: 'left-shoulder',  type: 'path', d: 'M80,61 C87,61 100,65 106,73 C110,79 110,86 110,93 L93,93 L80,93 Z' },
  { frontId: 'chest',          backId: 'upper-back',     type: 'path', d: 'M40,61 L80,61 L80,93 L40,93 Z' },
  { frontId: 'left-arm',       backId: 'right-arm',      type: 'path', d: 'M10,93 L27,93 C27,110 26,122 25,132 C24,147 23,159 23,169 L12,169 C12,159 11,147 10,132 C10,122 10,110 10,93 Z' },
  { frontId: 'right-arm',      backId: 'left-arm',       type: 'path', d: 'M110,93 L93,93 C93,110 94,122 95,132 C96,147 97,159 97,169 L108,169 C108,159 110,147 110,132 C110,122 110,110 110,93 Z' },
  { frontId: 'left-hand',      backId: 'right-hand',     type: 'path', d: 'M12,169 C9,174 9,180 11,185 C13,189 19,191 25,189 C30,187 31,181 29,175 L23,169 Z' },
  { frontId: 'right-hand',     backId: 'left-hand',      type: 'path', d: 'M108,169 C111,174 111,180 109,185 C107,189 101,191 95,189 C90,187 89,181 91,175 L97,169 Z' },
  { frontId: 'stomach',        backId: 'lower-back',     type: 'path', d: 'M40,93 L80,93 L79,137 L41,137 Z' },
  { frontId: 'hips',           backId: 'hips',           type: 'path', d: 'M41,137 L79,137 L83,161 L37,161 Z' },
  { frontId: 'left-leg',       backId: 'right-leg',      type: 'path', d: 'M37,161 L60,161 L58,266 L39,266 Z' },
  { frontId: 'right-leg',      backId: 'left-leg',       type: 'path', d: 'M60,161 L83,161 L81,266 L62,266 Z' },
  { frontId: 'left-foot',      backId: 'right-foot',     type: 'path', d: 'M39,266 L58,266 C60,271 59,277 55,280 C48,283 39,282 35,277 C32,272 33,266 39,266 Z' },
  { frontId: 'right-foot',     backId: 'left-foot',      type: 'path', d: 'M62,266 L81,266 C87,266 88,272 85,277 C81,282 72,283 65,280 C61,277 60,271 62,266 Z' },
]

function regionStyle(selected: boolean): React.CSSProperties {
  return {
    fill: selected ? 'rgba(29,158,117,0.38)' : 'rgba(29,158,117,0.08)',
    stroke: selected ? '#1D9E75' : '#c8d6d2',
    strokeWidth: selected ? 1.5 : 0.8,
    cursor: 'pointer',
    transition: 'fill 0.12s, stroke 0.12s',
    outline: 'none',
  }
}

export default function BodySilhouette({ view, selectedRegions, onToggle }: Props) {
  return (
    <svg
      viewBox="0 0 120 298"
      style={{ width: '100%', maxWidth: 160, height: 'auto' }}
      role="img"
      aria-label={`${view === 'front' ? 'Front' : 'Back'} body map — tap regions to select`}
    >
      {REGIONS.map(region => {
        const id = view === 'front' ? region.frontId : region.backId
        const selected = selectedRegions.has(id)
        const style = regionStyle(selected)
        const label = id.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
        const commonProps = {
          key: id,
          style,
          className: selected ? 'region-pulse' : '',
          role: 'button' as const,
          tabIndex: 0,
          'aria-label': `${label} — tap to select`,
          'aria-pressed': selected,
          onPointerDown: (e: React.PointerEvent) => {
            e.preventDefault()
            onToggle(id)
          },
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onToggle(id)
            }
          },
        }

        if (region.type === 'ellipse') {
          return <ellipse {...commonProps} cx={region.cx} cy={region.cy} rx={region.rx} ry={region.ry} />
        }
        return <path {...commonProps} d={region.d} />
      })}
    </svg>
  )
}
