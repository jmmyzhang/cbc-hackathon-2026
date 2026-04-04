'use client'

import { BodyRegion } from '@/lib/types'

type RegionDef =
  | { id: BodyRegion; label: string; shape: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { id: BodyRegion; label: string; shape: 'rect'; x: number; y: number; width: number; height: number; rx?: number }

const REGIONS: RegionDef[] = [
  { id: 'head',           label: 'Head',            shape: 'ellipse', cx: 100, cy: 40,  rx: 33, ry: 37 },
  { id: 'neck',           label: 'Neck',            shape: 'rect',    x: 88,  y: 75,  width: 24,  height: 20, rx: 4  },
  { id: 'left-shoulder',  label: 'Left shoulder',   shape: 'rect',    x: 25,  y: 93,  width: 35,  height: 45, rx: 10 },
  { id: 'chest',          label: 'Chest',           shape: 'rect',    x: 58,  y: 93,  width: 84,  height: 70, rx: 8  },
  { id: 'right-shoulder', label: 'Right shoulder',  shape: 'rect',    x: 140, y: 93,  width: 35,  height: 45, rx: 10 },
  { id: 'left-arm',       label: 'Left arm',        shape: 'rect',    x: 22,  y: 136, width: 28,  height: 76, rx: 12 },
  { id: 'right-arm',      label: 'Right arm',       shape: 'rect',    x: 150, y: 136, width: 28,  height: 76, rx: 12 },
  { id: 'stomach',        label: 'Stomach',         shape: 'rect',    x: 63,  y: 161, width: 74,  height: 56, rx: 8  },
  { id: 'left-hand',      label: 'Left hand',       shape: 'rect',    x: 18,  y: 210, width: 32,  height: 28, rx: 8  },
  { id: 'right-hand',     label: 'Right hand',      shape: 'rect',    x: 150, y: 210, width: 32,  height: 28, rx: 8  },
  { id: 'hips',           label: 'Hips',            shape: 'rect',    x: 56,  y: 215, width: 88,  height: 40, rx: 8  },
  { id: 'left-leg',       label: 'Left leg',        shape: 'rect',    x: 57,  y: 253, width: 38,  height: 94, rx: 10 },
  { id: 'right-leg',      label: 'Right leg',       shape: 'rect',    x: 105, y: 253, width: 38,  height: 94, rx: 10 },
  { id: 'left-foot',      label: 'Left foot',       shape: 'rect',    x: 50,  y: 345, width: 44,  height: 26, rx: 8  },
  { id: 'right-foot',     label: 'Right foot',      shape: 'rect',    x: 107, y: 345, width: 44,  height: 26, rx: 8  },
]

interface Props {
  selectedRegions: BodyRegion[]
  onRegionToggle: (region: BodyRegion) => void
}

export default function BodySilhouette({ selectedRegions, onRegionToggle }: Props) {
  const isSelected = (id: BodyRegion) => selectedRegions.includes(id)

  const getFill = (id: BodyRegion) =>
    isSelected(id) ? 'rgba(201,107,63,0.33)' : '#C8D4A8'

  const getStroke = (id: BodyRegion) =>
    isSelected(id) ? '#C96B3F' : '#A8B888'

  const getStrokeWidth = (id: BodyRegion) =>
    isSelected(id) ? 2 : 1.5

  const handleKey = (e: React.KeyboardEvent, id: BodyRegion) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onRegionToggle(id)
    }
  }

  const sharedProps = (region: RegionDef) => ({
    fill: getFill(region.id),
    stroke: getStroke(region.id),
    strokeWidth: getStrokeWidth(region.id),
    className: isSelected(region.id) ? 'region-pulse' : '',
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `${region.label} — tap to ${isSelected(region.id) ? 'deselect' : 'select'}`,
    'aria-pressed': isSelected(region.id),
    onPointerDown: () => onRegionToggle(region.id),
    onKeyDown: (e: React.KeyboardEvent<SVGElement>) => handleKey(e, region.id),
    style: { cursor: 'pointer', outline: 'none' } as React.CSSProperties,
  })

  return (
    <svg
      viewBox="0 0 200 380"
      aria-label="Interactive body map — tap regions to select them"
      style={{ width: '100%', maxWidth: 220, display: 'block', margin: '0 auto' }}
    >
      {REGIONS.map(region => {
        const props = sharedProps(region)
        if (region.shape === 'ellipse') {
          return (
            <ellipse
              key={region.id}
              cx={region.cx} cy={region.cy} rx={region.rx} ry={region.ry}
              {...props}
            />
          )
        }
        return (
          <rect
            key={region.id}
            x={region.x} y={region.y}
            width={region.width} height={region.height}
            rx={region.rx ?? 0}
            {...props}
          />
        )
      })}
    </svg>
  )
}
