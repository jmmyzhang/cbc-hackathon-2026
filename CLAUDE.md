# BodyMap — CLAUDE.md

## Project

Mobile-first PWA for neurodivergent individuals (ADHD, autism) with alexithymia.
Users tap body regions → select sensation descriptors → Claude AI suggests emotional hypotheses with a 1–10 resonance rating system.

## Current Status

**Phases 1, 2, 3 ✅ complete. Starting Phase 4.**

- Auth (magic link), middleware, Supabase client/server — done
- Interactive SVG body map (front + back view), descriptor panel — done
- Claude integration, safety check, analyze API route, Supabase session save — done
- Insights page, History timeline (newest first, Supabase-backed) — done
- Pattern analysis, profile polish — Phase 4

## Stack

| Layer | Tool |
|-------|------|
| Framework | Next.js 14.2.30, App Router |
| Styling | Tailwind CSS + inline styles |
| Database + Auth | Supabase (Postgres + Supabase Auth) |
| AI | Anthropic SDK — `claude-sonnet-4-6`, temperature 0 |
| Deployment | Vercel |
| Language | TypeScript throughout |

## Environment Variables

Required in `.env.local` (never commit):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server/API routes ONLY
ANTHROPIC_API_KEY=              # server/API routes ONLY
```

**Supabase project:** `mghxgcbvylmgvwzqlquj`

**Supabase redirect URLs** (must be added in dashboard → Auth → URL Configuration):
- `http://localhost:3000/callback`
- `https://<your-vercel-domain>/callback`

**DB migration:** Already applied. Do NOT re-run `001_initial.sql`.

## Critical Rules

1. **`ANTHROPIC_API_KEY` is server-only.** All Claude calls go through `/api/` routes.
2. **`SUPABASE_SERVICE_ROLE_KEY` is server-only.** Never use client-side.
3. **Crisis check first.** `lib/safety.ts` runs BEFORE every Claude call. No exceptions.
4. **Claude at temperature 0** for the analyze endpoint.
5. **Validate Claude JSON** before storing — malformed response must show graceful error.
6. **RLS enforced** — users only read/write their own data.
7. **No medical/therapy claims** — onboarding disclaimer on login page is required.

## Design Tokens

```
Primary accent:   #C96B3F  (terracotta — buttons, selected states, active nav)
Background:       #E8EDD6  (light olive)
Surface:          #F3F6E9  (slightly lighter olive)
Cards:            #FFFFFF
Text dark:        #253018
Text mid:         #5E6E42
Text muted:       #8A9A6E
Body fill:        #C8D4A8  (unselected region)
Body stroke:      #A8B888
Body selected:    rgba(201,107,63,0.33) fill + #C96B3F stroke
Chip unselected:  #E0E8CC
Border:           #C8D4A8
Radius card:      12px
Radius sheet:     20px
Radius chip:      999px
Font:             system-ui, -apple-system
Max width:        430px
Min tap target:   44×44px
```

## File Structure

```
app/
  layout.tsx                      # Root layout — SafetyBanner + BottomNav (4 tabs)
  page.tsx                        # Redirect: authed→/map, else→/login
  (auth)/login/page.tsx           # Magic link login — DONE
  (auth)/callback/route.ts        # Supabase auth callback — DONE (route = /callback)
  map/page.tsx                    # Body map screen — DONE (Phase 2+3)
  insights/page.tsx               # Redirects to /insights/[latest sessionId] — DONE
  insights/[sessionId]/page.tsx   # Session insights with back button — DONE
  history/page.tsx                # Timeline, newest first, Supabase-backed — DONE
  profile/page.tsx                # Sign-out — DONE
  api/
    analyze/route.ts              # POST: safety → Claude → Supabase → {sessionId} — DONE
    pattern/route.ts              # POST: pattern analysis — Phase 4

components/
  BodyMap/
    BodySilhouette.tsx    # SVG front+back body map, Set<BodyRegion> selection
    BodyMap.tsx           # Holds selectedRegions + descriptors state, renders both views
  Descriptors/
    DescriptorPanel.tsx   # Controlled bottom sheet (receives state from BodyMap)
    DescriptorChip.tsx    # Pill chip, selected/unselected
  Results/
    InsightsView.tsx      # Shared insights display (used by both insights pages)
    HypothesisCard.tsx    # Card with BoxRating 1–10 interactive boxes
  History/
    SessionCard.tsx       # Timeline entry — dot+line, region pills, mini boxes, links to /insights/[id]
  shared/
    BottomNav.tsx         # Pill-style 4-tab nav: Map, Insights, History, Profile
    SafetyBanner.tsx      # DONE
    LoadingSpinner.tsx    # DONE

lib/
  supabase/client.ts      # Browser Supabase client
  supabase/server.ts      # Server Supabase client + service client
  claude/
    analyze.ts            # Claude API call + JSON validation — DONE
    prompts.ts            # System prompt + buildUserMessage() — DONE
    pattern.ts            # Pattern analysis — Phase 4
  safety.ts               # Crisis keyword detection — DONE
  types.ts                # All shared types

middleware.ts             # Auth guards /map, /insights, /results, /history
```

## Key Component Contracts

### BodySilhouette
```ts
Props: { view: 'front' | 'back', selectedRegions: Set<BodyRegion>, onToggle: (r: BodyRegion) => void }
```
- SVG viewBox `0 0 120 298`, uses `<path>` and `<ellipse>` elements
- Handles front/back mirroring (left-shoulder↔right-shoulder, chest↔upper-back, etc.)
- `onPointerDown` + keyboard (`Enter`/`Space`) for accessibility

### BodyMap
- Owns `selectedRegions: Set<BodyRegion>`, `descriptors: Map<BodyRegion, RegionDescriptors>`, `note: string`
- Renders two `BodySilhouette` views side-by-side (Front / Back)
- Passes controlled state down to `DescriptorPanel`

### DescriptorPanel
```ts
Props: { selectedRegions: Set<BodyRegion>, descriptors: Map<BodyRegion, RegionDescriptors>,
         onDescriptorChange, note, onNoteChange, onSubmit }
```
- Fixed bottom sheet, slides up via CSS transform when `selectedRegions.size > 0`
- Shows all selected regions with their own quality/intensity/movement chip rows
- Analyze button disabled until at least one descriptor is selected

### HypothesisCard
- Local `score` state (1–10), defaults from `confidence` level (high→8, medium→5, low→3)
- Interactive `BoxRating`: 10 clickable boxes, filled = terracotta

### InsightsView
```ts
Props: { claudeResponse, sensationMap?, backHref?, backLabel? }
```
- Used by both `/insights/page.tsx` (no back button) and `/insights/[sessionId]/page.tsx` (back → /history)

### SessionCard
```ts
Props: { session: Session, isFirst?: boolean, isLast?: boolean }
```
- `isFirst` hides the connector line above the top dot
- `isLast` hides the connector line below the bottom dot
- Entire card is a `<Link href="/insights/[session.id]">`

## Navigation

4-tab pill nav (BottomNav): **Map → Insights → History → Profile**

- `/insights` is a server component that redirects to `/insights/[latest-session-id]`
- Switching tabs and returning to Insights always shows the latest analysis
- New analyses create a new Supabase session → new permanent URL

## DB Schema

- **sessions**: `id`, `user_id`, `created_at`, `sensation_map JSONB`, `claude_response JSONB`, `user_confirmations JSONB`
- **patterns**: `id`, `user_id`, `generated_at`, `insight TEXT`, `sessions_referenced UUID[]`
- RLS: users see only their own rows
- Indexes on `(user_id, created_at DESC)` and `(user_id, generated_at DESC)`

## Analyze Flow (Phase 3 — complete)

```
POST /api/analyze
  ↓ auth check
  ↓ lib/safety.ts — crisis keywords → return CrisisResponse immediately
  ↓ lib/claude/analyze.ts — claude-sonnet-4-6, temp 0
  ↓ validateResponse() — malformed JSON throws, returns graceful error
  ↓ supabase.from('sessions').insert(...)
  ↓ return { sessionId, claudeResponse }
```

`map/page.tsx` receives `sessionId` → `router.push('/insights/${sessionId}')`

---

## Phase 4 — Pattern Analysis + Polish

1. `app/api/pattern/route.ts` — analyze multiple sessions for recurring patterns
2. `lib/claude/pattern.ts` — pattern prompt + Claude call
3. `components/History/PatternInsight.tsx` — pattern card shown above timeline
4. Profile page improvements (stats, sign-out, account)
5. `user_confirmations` write-back — save box rating scores to Supabase
6. Loading states everywhere Claude is thinking
7. Error boundaries / graceful fallbacks
8. Test on real mobile (iOS Safari + Android Chrome)
9. Deploy: `vercel --prod`, add env vars in Vercel dashboard

## Running Locally

```bash
npm install
# Ensure .env.local has all 4 keys
npm run dev   # http://localhost:3000
```
