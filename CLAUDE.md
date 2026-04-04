# BodyMap — CLAUDE.md

## Project

Mobile-first PWA for neurodivergent individuals (ADHD, autism) with alexithymia.
Users tap body regions → select sensation descriptors → Claude AI suggests emotional hypotheses.

## Current Status

**Phase 1 ✅ complete. Starting Phase 2.**

The foundation is fully scaffolded and running. Next task: build the interactive SVG body map and descriptor panel. See **Phase 2** below for exact specs.

## Stack

| Layer | Tool |
|-------|------|
| Framework | Next.js 14.2.30, App Router |
| Styling | Tailwind CSS |
| Database + Auth | Supabase (Postgres + Supabase Auth) |
| AI | Anthropic SDK — `claude-sonnet-4-6`, temperature 0 |
| Deployment | Vercel |
| Language | TypeScript throughout |

## Environment Variables

Required in `.env.local` (never commit — get the file from a teammate):

```
NEXT_PUBLIC_SUPABASE_URL=        # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Safe for browser
SUPABASE_SERVICE_ROLE_KEY=       # Server/API routes ONLY — never expose to client
ANTHROPIC_API_KEY=               # Server/API routes ONLY — never expose to client
```

**Supabase project:** `mghxgcbvylmgvwzqlquj` (find keys at supabase.com → project settings → API)

**DB migration:** Already applied. Do NOT re-run `001_initial.sql` on the shared project.

## Critical Rules

1. **`ANTHROPIC_API_KEY` is server-only.** All Claude calls go through `/api/` routes.
2. **`SUPABASE_SERVICE_ROLE_KEY` is server-only.** Never use it client-side.
3. **Crisis check first.** `lib/safety.ts` must run BEFORE every Claude call. No exceptions.
4. **Claude at temperature 0** for the analyze endpoint (consistent hypotheses).
5. **Validate Claude JSON** before storing or displaying — malformed response must show a graceful error, not crash.
6. **RLS enforced** — users only read/write their own data.
7. **No medical/therapy claims** — onboarding disclaimer is required.

## File Structure

```
app/
  layout.tsx                  # Root layout, PWA meta tags, SafetyBanner + BottomNav
  page.tsx                    # Redirect: authed→/map, else→/login
  (auth)/login/page.tsx       # Magic link login — DONE
  (auth)/callback/route.ts    # Supabase auth callback — DONE
  map/page.tsx                # Body map screen (protected) — stub, Phase 2
  results/[sessionId]/page.tsx  # stub, Phase 4
  history/page.tsx              # stub, Phase 4
  profile/page.tsx              # sign-out — DONE
  api/
    analyze/route.ts          # POST: sensation map → Claude → Supabase — stub, Phase 3
    pattern/route.ts          # POST: pattern analysis — stub, stretch
components/
  BodyMap/
    BodySilhouette.tsx        # Interactive SVG — Phase 2
    RegionOverlay.tsx         # Phase 2
    BodyMap.tsx               # Phase 2
  Descriptors/
    DescriptorPanel.tsx       # Bottom sheet (quality/intensity/movement) — Phase 2
    DescriptorChip.tsx        # Phase 2
  Results/
    HypothesisCard.tsx        # Phase 4
    ResultsPanel.tsx          # Phase 4
  History/
    SessionCard.tsx           # Phase 4
    PatternInsight.tsx        # Stretch
  shared/
    BottomNav.tsx             # DONE
    SafetyBanner.tsx          # DONE
    LoadingSpinner.tsx        # DONE
lib/
  supabase/client.ts          # DONE
  supabase/server.ts          # DONE (includes createServiceClient)
  claude/
    analyze.ts                # Phase 3
    pattern.ts                # Stretch
    prompts.ts                # Phase 3
  safety.ts                   # Phase 3
  types.ts                    # DONE — all shared types
middleware.ts                 # DONE — auth guards /map, /results, /history
supabase/migrations/
  001_initial.sql             # DONE + applied
```

## Design Tokens

```
Primary teal:   #1D9E75
Background:     #FAFAF9
Text:           #1C1C1A
Border subtle:  rgba(0,0,0,0.10)
Radius card:    12px
Radius sheet:   20px
Radius chip:    999px
Font:           system-ui, -apple-system
Max width:      430px (centered on desktop)
Min tap target: 44×44px
```

## Body Regions (SVG IDs)

`head`, `neck`, `chest`, `left-shoulder`, `right-shoulder`, `left-arm`, `right-arm`,
`stomach`, `left-hand`, `right-hand`, `upper-back`, `hips`, `left-leg`, `right-leg`,
`left-foot`, `right-foot`

## DB Schema

- **sessions**: `id`, `user_id`, `created_at`, `sensation_map JSONB`, `claude_response JSONB`, `user_confirmations JSONB`
- **patterns**: `id`, `user_id`, `generated_at`, `insight TEXT`, `sessions_referenced UUID[]`
- Both tables have RLS: users see only their own rows.
- Indexes on `(user_id, created_at DESC)` and `(user_id, generated_at DESC)`.

---

## Phase 2 — Body Map (next up)

Build the interactive body map and descriptor panel. When complete, `/map` should be a fully functional UI (no API yet — just local state and submit button).

### Components to build

#### `components/BodyMap/BodySilhouette.tsx`

Interactive SVG body silhouette. Key requirements:

- `viewBox="0 0 200 400"` — tall/narrow for mobile
- Gender-neutral front-facing human outline
- Named `<path>` or `<rect>` regions with IDs matching `BodyRegion` type in `lib/types.ts`
- **Region states:**
  - Default: transparent fill, no border
  - Hover/focus: `rgba(29,158,117,0.08)` fill, subtle teal border
  - Selected: `rgba(29,158,117,0.30)` fill, `#1D9E75` border + `region-pulse` CSS class
- Multiple regions selectable simultaneously; tap again to deselect
- `region-pulse` animation is defined in `globals.css` (opacity only, respects `prefers-reduced-motion`)
- Use `onPointerDown` not `onClick` for touch+mouse compatibility
- Props: `onRegionsChange: (regions: BodyRegion[]) => void`
- Each region `<path>` needs `aria-label="[Region name] — tap to select"` and `role="button"` and `tabIndex={0}`

#### `components/BodyMap/RegionOverlay.tsx`

Thin wrapper that renders the highlight state on top of the silhouette. May be merged into BodySilhouette if it's cleaner — use your judgement.

#### `components/BodyMap/BodyMap.tsx`

Orchestrator. Holds `selectedRegions` state, renders `BodySilhouette` + `DescriptorPanel`, exposes `onSubmit: (map: SensationMap) => void` prop.

#### `components/Descriptors/DescriptorChip.tsx`

Selectable chip. Props: `label`, `selected`, `onToggle`.

- Unselected: light gray fill (`rgba(0,0,0,0.06)`), gray border
- Selected: `#1D9E75` fill, white text
- Min 44×44px tap target
- `aria-pressed` attribute reflects selected state

#### `components/Descriptors/DescriptorPanel.tsx`

Bottom sheet that appears when ≥1 region is selected.

- Slides up from bottom (CSS transform transition, 300ms ease)
- For each selected region, shows 3 chip groups: **Quality**, **Intensity**, **Movement**
- Descriptor options are in `DESCRIPTOR_OPTIONS` from `lib/types.ts`
- One chip selectable per category per region
- Stores state as `RegionDescriptors[]` (type in `lib/types.ts`)
- Has a **"Analyze" / submit button** at the bottom (calls `onSubmit`)
- Optional free-text note input (single line, placeholder: "Anything else you notice?")
  - Note: this field will be checked for crisis keywords in Phase 3

### Wiring in `/app/map/page.tsx`

Replace the stub with:
```tsx
'use client'
// local state: SensationMap
// render: <BodyMap onSubmit={handleSubmit} />
// on submit: show LoadingSpinner, POST to /api/analyze (Phase 3 — for now just console.log)
```

### SVG region layout guide (approximate coordinates in 200×400 viewBox)

```
head:           ellipse ~cx=100 cy=40 rx=30 ry=35
neck:           rect ~x=88 y=72 w=24 h=20
chest:          rect ~x=65 y=92 w=70 h=60
left-shoulder:  rect ~x=32 y=92 w=35 h=35
right-shoulder: rect ~x=133 y=92 w=35 h=35
left-arm:       rect ~x=30 y=127 w=32 h=70
right-arm:      rect ~x=138 y=127 w=32 h=70
left-hand:      rect ~x=26 y=197 w=36 h=30
right-hand:     rect ~x=138 y=197 w=36 h=30
stomach:        rect ~x=65 y=152 w=70 h=50
upper-back:     (label only — shown as a subtle "back" indicator or second silhouette)
hips:           rect ~x=62 y=202 w=76 h=35
left-leg:       rect ~x=62 y=237 w=34 h=90
right-leg:      rect ~x=104 y=237 w=34 h=90
left-foot:      rect ~x=55 y=327 w=40 h=24
right-foot:     rect ~x=105 y=327 w=40 h=24
```

These are guides, not exact constraints. Adjust for visual clarity.

---

## Phase 3 — Claude Integration (after Phase 2)

1. `lib/safety.ts` — crisis keyword detection (see product spec)
2. `lib/claude/prompts.ts` — system prompt (see product spec)
3. `lib/claude/analyze.ts` — Claude API call with structured JSON output
4. `app/api/analyze/route.ts` — full impl: safety → Claude → Supabase save → return `{ sessionId, claudeResponse }`
5. Wire `/map/page.tsx` submit → API → redirect to `/results/[sessionId]`

---

## Phase 4 — Results + History

1. `components/Results/HypothesisCard.tsx` — confirm/dismiss UI per hypothesis
2. `components/Results/ResultsPanel.tsx` — container
3. `app/results/[sessionId]/page.tsx` — fetch session from Supabase, render panel
4. `components/History/SessionCard.tsx` — summary card
5. `app/history/page.tsx` — list of past sessions

---

## Phase 5 — Polish + Deploy

1. Loading states everywhere Claude is thinking (dim body map + spinner)
2. Error boundaries / graceful fallbacks
3. Test on real mobile device (iOS Safari + Android Chrome)
4. Deploy to Vercel: `vercel --prod`, add env vars in Vercel dashboard

---

## Running Locally

```bash
git clone <repo>
npm install
# Get .env.local from a teammate (contains Supabase + Anthropic keys)
npm run dev       # http://localhost:3000
```
