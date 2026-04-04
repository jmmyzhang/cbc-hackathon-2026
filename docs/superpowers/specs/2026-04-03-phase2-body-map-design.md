# Phase 2 — Body Map Design Spec
**Date:** 2026-04-03
**Status:** Approved

## Overview

Build the interactive body map and descriptor panel for `/app/map`. When complete, `/map` is a fully functional UI with local state — no API calls yet (Phase 3). Users tap regions on a front and back silhouette, then describe sensations via chip selectors.

---

## 1. Type Changes (`lib/types.ts`)

Add `lower-back` to the `BodyRegion` union and `BODY_REGIONS` array:

```ts
export type BodyRegion =
  | 'head' | 'neck' | 'chest'
  | 'left-shoulder' | 'right-shoulder'
  | 'left-arm' | 'right-arm'
  | 'stomach'
  | 'left-hand' | 'right-hand'
  | 'upper-back' | 'lower-back'   // ← lower-back added
  | 'hips'
  | 'left-leg' | 'right-leg'
  | 'left-foot' | 'right-foot'
```

No other type changes.

---

## 2. Component Tree

```
app/map/page.tsx              'use client' — holds SensationMap, shows LoadingSpinner on submit
  └── BodyMap.tsx             holds selectedRegions: Set<BodyRegion>, descriptors: Map<BodyRegion, RegionDescriptors>
        ├── BodySilhouette.tsx  view="front"
        ├── BodySilhouette.tsx  view="back"
        └── DescriptorPanel.tsx
              └── DescriptorChip.tsx (×many)
```

---

## 3. Component Specs

### `BodySilhouette.tsx`

**Props:**
```ts
{
  view: 'front' | 'back'
  selectedRegions: Set<BodyRegion>
  onToggle: (region: BodyRegion) => void
}
```

- `viewBox="0 0 120 298"`, rendered at 50% of available width minus gap
- Segmented anatomical regions — each body part is a distinct `<path>` or `<ellipse>` that fits together to form the silhouette (Variant 1 / seams visible style)
- Front view renders: head, neck, left-shoulder, right-shoulder, chest, left-arm, right-arm, left-hand, right-hand, stomach, hips, left-leg, right-leg, left-foot, right-foot
- Back view renders: same regions with left/right mirrored, replacing chest→upper-back and stomach→lower-back
- Each region element:
  - `role="button"`, `tabIndex={0}`
  - `aria-label="[Region name] — tap to select"`
  - `aria-pressed={selectedRegions.has(regionId)}`
  - `onPointerDown` (not `onClick`) for touch+mouse compatibility
  - `className={selected ? 'region-pulse' : ''}` on selected state

**Region visual states:**
| State | Fill | Stroke | Width |
|---|---|---|---|
| Default | `rgba(29,158,117,0.08)` | `#c8d6d2` | 0.8px |
| Hover/focus | `rgba(29,158,117,0.20)` | `#1D9E75` | 1px |
| Selected | `rgba(29,158,117,0.38)` | `#1D9E75` | 1.5px |

Selected regions also get CSS class `region-pulse` (opacity animation, already defined in `globals.css`, respects `prefers-reduced-motion`).

**SVG region coordinates** (viewBox 0 0 120 298):
```
head:            ellipse cx=60 cy=23 rx=16 ry=18
neck:            M54,41 C53,46 53,51 53,55 C54,58 57,59 60,59 C63,59 66,58 67,55 C67,51 67,46 66,41 Z
left-shoulder:   M40,61 C33,61 20,65 14,73 C10,79 10,86 10,93 L27,93 L40,93 Z
right-shoulder:  M80,61 C87,61 100,65 106,73 C110,79 110,86 110,93 L93,93 L80,93 Z
chest:           M40,61 L80,61 L80,93 L40,93 Z
left-arm:        M10,93 L27,93 C27,110 26,122 25,132 C24,147 23,159 23,169 L12,169 C12,159 11,147 10,132 C10,122 10,110 10,93 Z
right-arm:       M110,93 L93,93 C93,110 94,122 95,132 C96,147 97,159 97,169 L108,169 C108,159 110,147 110,132 C110,122 110,110 110,93 Z
left-hand:       M12,169 C9,174 9,180 11,185 C13,189 19,191 25,189 C30,187 31,181 29,175 L23,169 Z
right-hand:      M108,169 C111,174 111,180 109,185 C107,189 101,191 95,189 C90,187 89,181 91,175 L97,169 Z
stomach:         M40,93 L80,93 L79,137 L41,137 Z
hips:            M41,137 L79,137 L83,161 L37,161 Z
left-leg:        M37,161 L60,161 L58,266 L39,266 Z
right-leg:       M60,161 L83,161 L81,266 L62,266 Z
left-foot:       M39,266 L58,266 C60,271 59,277 55,280 C48,283 39,282 35,277 C32,272 33,266 39,266 Z
right-foot:      M62,266 L81,266 C87,266 88,272 85,277 C81,282 72,283 65,280 C61,277 60,271 62,266 Z

Back view substitutions (same coordinates, different IDs):
  chest    → upper-back
  stomach  → lower-back
  Left/right positions mirrored (left-shoulder path used for right-shoulder slot, etc.)
```

---

### `BodyMap.tsx`

**Props:**
```ts
{ onSubmit: (map: SensationMap) => void }
```

**State:**
```ts
selectedRegions: Set<BodyRegion>       // toggled by either silhouette
descriptors: Map<BodyRegion, RegionDescriptors>
```

**Behaviour:**
- `onToggle(region)`: adds to or removes from `selectedRegions`. On remove, also deletes from `descriptors`.
- Passes the same `selectedRegions` and `onToggle` to both silhouettes.
- On submit: builds `SensationMap` from `descriptors` values + optional note, calls `onSubmit`.

**Layout:**
```
flex row, gap-2, justify-center
  ├── [Front label + BodySilhouette view="front"]
  └── [Back label  + BodySilhouette view="back"]
DescriptorPanel (below, slides up)
```

---

### `DescriptorPanel.tsx`

**Props:**
```ts
{
  selectedRegions: Set<BodyRegion>
  descriptors: Map<BodyRegion, RegionDescriptors>
  onDescriptorChange: (region: BodyRegion, category: DescriptorCategory, value: string | undefined) => void
  onSubmit: () => void
}
```

- Visible when `selectedRegions.size > 0`
- Slides up: `transform: translateY(0)` / `translateY(100%)`, `transition: transform 300ms ease`
- For each selected region renders a section with label + 3 chip groups (quality, intensity, movement)
- One chip selectable per category per region — tapping selected chip deselects it (toggle)
- Optional free-text note input at bottom, placeholder: "Anything else you notice?"
- "Analyze" button calls `onSubmit`; disabled if no descriptors filled for any region

---

### `DescriptorChip.tsx`

**Props:** `label: string`, `selected: boolean`, `onToggle: () => void`

- Min 44×44px tap target
- `aria-pressed={selected}`
- Unselected: `rgba(0,0,0,0.06)` fill, gray border
- Selected: `#1D9E75` fill, white text

---

## 4. `/app/map/page.tsx`

```tsx
'use client'
// state: sensationMap (for future use), loading: boolean
// render: <BodyMap onSubmit={handleSubmit} />
// handleSubmit: setLoading(true), console.log(map), setTimeout → setLoading(false)
// while loading: show <LoadingSpinner />
```

---

## 5. What's explicitly out of scope

- API call to `/api/analyze` — Phase 3
- Crisis keyword check — Phase 3
- Results page — Phase 4
- `upper-back` / `lower-back` back-silhouette visual differentiation beyond region ID — not needed
