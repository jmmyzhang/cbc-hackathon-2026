# UI Polish — Design Spec
_Date: 2026-04-04_

## Scope

Four targeted UI improvements:

1. **Active region glow** — body map highlights the region being edited
2. **Swipe-to-delete** — history session cards can be swiped left to delete
3. **Sparkline trends** — profile replaces static average bars with per-session trend lines
4. **Scroll-to-top** — floating button appears on history after scrolling 300px

---

## 1. Active Region Glow (Body Map)

### Goal
While the descriptor sheet is open, the user should always know which region they're editing. Currently the region stays filled but has no animation.

### Design
- Add `activeRegion: BodyRegion | null` prop to `BodySilhouette`
- In `regionStyle()`, when `region === activeRegion`, add CSS class `region-active`
- Add keyframe to `globals.css`:

```css
@keyframes region-glow {
  0%, 100% { filter: drop-shadow(0 0 3px rgba(201,107,63,0.5)); }
  50%       { filter: drop-shadow(0 0 9px rgba(201,107,63,0.85)); }
}
.region-active {
  animation: region-glow 1.8s ease-in-out infinite;
}
```

- `BodyMap` already holds `activeRegion` state — pass it through to both `BodySilhouette` instances (front and back)
- Animation stops automatically when `activeRegion` becomes `null` (sheet dismissed)

### Files changed
- `globals.css` — add keyframe + `.region-active` class
- `components/BodyMap/BodySilhouette.tsx` — accept `activeRegion` prop, apply class conditionally
- `components/BodyMap/BodyMap.tsx` — pass `activeRegion` to both silhouettes

---

## 2. Swipe-to-Delete (History)

### Goal
Users can remove sessions from history without navigating into them. Swipe left → red Delete button appears → tap to confirm delete.

### Interaction model
- Swipe left: card translates left (clamped to -72px), revealing a 72px-wide red Delete button behind it
- At -72px threshold: card snaps and stays open
- `onPointerUp` before threshold: card springs back to 0 (no delete)
- Tapping Delete button: optimistically removes card from list immediately, then calls API in background (no rollback on error — keep it simple)
- Tapping/swiping right: card snaps back to 0
- Navigation (Link): only fires if no horizontal swipe occurred (`didSwipe` ref tracks this)

### API
New route: `DELETE /api/sessions/[sessionId]/route.ts`
- Auth check (same pattern as confirmations PATCH)
- Verify session belongs to user: `.eq('user_id', user.id)`
- `supabase.from('sessions').delete().eq('id', sessionId)`
- Returns `200 {}` on success, `404` if not found, `403` if wrong user

### State
`HistoryList` currently takes `sessions` as a prop and renders them directly. It needs to own sessions in `useState` to support optimistic removal:

```ts
const [items, setItems] = useState<Session[]>(sessions)
// on confirmed delete:
setItems(prev => prev.filter(s => s.id !== deletedId))
```

### Gesture implementation in `SessionCard`
- New props: `onDelete: (id: string) => void`
- Internal state: `offsetX: number` (0 = resting, -72 = open)
- Pointer events on wrapper div:
  - `onPointerDown`: record `startX`, set `dragging = true`
  - `onPointerMove`: compute `dx`, clamp to `[−72, 0]`, set `offsetX = dx`, set `didSwipe` if `|dx| > 4`
  - `onPointerUp`: if `offsetX < -36` snap to -72, else spring to 0
- Card content: `transform: translateX(${offsetX}px)`, `transition` only when not actively dragging (to allow smooth spring-back)
- Delete button: positioned absolute, right-aligned, 72px wide, `background: #E53935`, white "Delete" label
- Link: wrapped with `onClick` guard — if `didSwipe.current`, `e.preventDefault()`

### Files changed
- `app/api/sessions/[sessionId]/route.ts` — new DELETE handler
- `components/History/SessionCard.tsx` — gesture layer + delete button + `onDelete` prop
- `components/History/HistoryList.tsx` — lift sessions into state, pass `onDelete` to each `SessionCard`

---

## 3. Sparkline Emotion Trends (Profile)

### Goal
Replace the static `MiniBoxes` average bars in `ProfileStats` with a tiny SVG sparkline per emotion, showing how resonance has trended across individual sessions (oldest → newest).

### Data shape

Extend `EmotionStat` type (local to `ProfileStats`):

```ts
type EmotionStat = {
  emotion: string
  totalScore: number
  count: number
  trend: number[]   // per-session scores, oldest → newest
}
```

In `computeStats()`, the sessions array is already sorted newest-first from the DB. Reverse it before iterating to build `trend` in chronological order.

### Sparkline component

New internal component `Sparkline` (co-located in `ProfileStats.tsx`):

```ts
function Sparkline({ values }: { values: number[] }) {
  // width=180, height=28
  // normalize: x = (i / max(n-1, 1)) * 180, y = (1 - v/10) * 24 + 2
  // render <polyline> + <circle> at last point
}
```

- If only 1 data point: render a flat horizontal line at the appropriate y with a dot
- If 0 data points: render nothing
- Stroke: `#C96B3F`, width `1.8`, rounded joins and caps
- End dot: `<circle r="3" fill="#C96B3F" />`
- SVG dimensions: `width="100%" height="28"` with `viewBox="0 0 180 28"`

### Rendering
Replace `<MiniBoxes score={avg} />` with `<Sparkline values={s.trend} />` in the emotion rows. The avg and session count label in the row header remain unchanged. Remove the `MiniBoxes` component from `ProfileStats.tsx` entirely.

### Files changed
- `components/Profile/ProfileStats.tsx` — extend `EmotionStat`, update `computeStats()`, add `Sparkline`, replace `MiniBoxes`

---

## 4. Scroll-to-Top Button (History)

### Goal
On long history lists, a floating button lets users return to the top without scrolling manually.

### Design
- Appears when `window.scrollY > 300`, hidden otherwise
- Fixed position: `bottom: calc(100px + env(safe-area-inset-bottom))`, `right: 20px`
- 44×44px circle, `background: #C96B3F`, white up-arrow SVG icon
- `onClick`: `window.scrollTo({ top: 0, behavior: 'smooth' })`

### Implementation
In `HistoryList` (already `'use client'`):

```ts
const [showScrollTop, setShowScrollTop] = useState(false)

useEffect(() => {
  const handler = () => setShowScrollTop(window.scrollY > 300)
  window.addEventListener('scroll', handler, { passive: true })
  return () => window.removeEventListener('scroll', handler)
}, [])
```

Button renders at end of JSX with `position: 'fixed'`, visible only when `showScrollTop`. No new component needed.

### Files changed
- `components/History/HistoryList.tsx` — scroll listener + conditional button

---

## Implementation Order

1. Active region glow — smallest change, isolated to BodyMap
2. Scroll-to-top — self-contained, no API work
3. Sparkline — ProfileStats only, no API work
4. Swipe-to-delete — most complex, requires new API route + state lift + gesture layer
