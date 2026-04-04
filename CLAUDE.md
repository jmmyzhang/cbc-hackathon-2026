# BodyMap — CLAUDE.md

## Project

Mobile-first PWA for neurodivergent individuals (ADHD, autism) with alexithymia.
Users tap body regions → fill descriptors per region → Claude AI suggests emotional hypotheses with a 1–10 resonance rating system.

## Current Status

**Phases 1, 2, 3, 4 (partial) ✅ complete.**

- Auth (magic link), middleware, Supabase client/server — done
- Interactive SVG body map (front + back view), per-region descriptor panel — done
- Claude integration, safety check, analyze API route, Supabase session save — done
- Insights page, History timeline (newest first, Supabase-backed) — done
- Resonance score write-back to `user_confirmations` — done
- History filter chips (Today, Yesterday, Past 7 days, etc.) — done
- Pattern analysis, profile polish — remaining Phase 4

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
Chip unselected:  #F3F6E9 bg + #C8D4A8 border + #5E6E42 text
Chip selected:    #C96B3F bg + white text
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
  layout.tsx                      # Root layout — SafetyBanner + BottomNav
                                  # paddingTop: calc(36px + safe-area-inset-top)
                                  # paddingBottom: calc(86px + safe-area-inset-bottom)
  page.tsx                        # Redirect: authed→/map, else→/login
  (auth)/login/page.tsx           # Magic link login — DONE
  (auth)/callback/route.ts        # Supabase auth callback — DONE (route = /callback)
  map/page.tsx                    # Body map screen — DONE
  insights/page.tsx               # Redirects to /insights/[latest sessionId] — DONE
  insights/[sessionId]/page.tsx   # Session insights with back button — DONE
  history/page.tsx                # Timeline, newest first — DONE
  profile/page.tsx                # Sign-out — DONE
  api/
    analyze/route.ts              # POST: safety → Claude → Supabase → {sessionId} — DONE
    sessions/[sessionId]/
      confirmations/route.ts      # PATCH: save resonance scores to user_confirmations — DONE
    pattern/route.ts              # POST: pattern analysis — remaining Phase 4

components/
  BodyMap/
    BodySilhouette.tsx    # SVG front+back body map, Set<BodyRegion> filled regions
    BodyMap.tsx           # activeRegion + draft state, derives filledRegions from descriptors
                          # Renders silhouettes + Analyze button (always visible below map)
  Descriptors/
    DescriptorPanel.tsx   # Single-region sheet — swipe-down handle, multi-select chips,
                          # Add button pinned outside scroll area, flex-column layout
    DescriptorChip.tsx    # Pill chip, capitalized label, terracotta when selected
  Results/
    InsightsView.tsx      # Owns confirmations state, debounced PATCH save, sorts by score
    HypothesisCard.tsx    # score + onScoreChange props (state lifted to InsightsView)
  History/
    HistoryList.tsx       # Client component — filter chips + filtered SessionCard list
    SessionCard.tsx       # Timeline entry — shows user's actual resonance score from
                          # user_confirmations (falls back to confidence default)
  shared/
    BottomNav.tsx         # Pill-style 4-tab nav: Map, Insights, History, Profile
                          # Total height: 86px + safe-area-inset-bottom
    SafetyBanner.tsx      # Fixed top banner, height: 36px + safe-area-inset-top
                          # Plain inline text (no flex) for reliable same-line rendering
    LoadingSpinner.tsx    # DONE

lib/
  supabase/client.ts      # Browser Supabase client
  supabase/server.ts      # Server Supabase client + service client
  claude/
    analyze.ts            # Claude API call + JSON validation — DONE
    prompts.ts            # buildUserMessage handles string[] descriptor arrays
    pattern.ts            # Pattern analysis — remaining Phase 4
  safety.ts               # Crisis keyword detection — DONE
  types.ts                # All shared types

middleware.ts             # Auth guards /map, /insights, /results, /history
```

## Key Component Contracts

### BodySilhouette
```ts
Props: { view: 'front' | 'back', selectedRegions: Set<BodyRegion>, onToggle: (r: BodyRegion) => void }
```
- SVG viewBox `0 0 120 298`
- `selectedRegions` = filled (confirmed) regions only — passed from BodyMap as `new Set(descriptors.keys())`

### BodyMap
- State: `descriptors: Map<BodyRegion, RegionDescriptors>`, `activeRegion: BodyRegion | null`, `draft: RegionDescriptors | null`, `note: string`
- `filledRegions = new Set(descriptors.keys())` — drives silhouette fill
- Tap unfilled region → open sheet with empty draft
- Tap filled region → open sheet with existing descriptors pre-loaded for editing
- Tap active region again → dismiss sheet
- "Add" → commits draft to descriptors map, clears activeRegion
- "Analyze" button below map — always visible, enabled when `descriptors.size > 0`

### DescriptorPanel
```ts
Props: { activeRegion, draft, onDraftChange, onAdd, onDismiss }
```
- Flex-column layout: drag handle (shrink 0) + scrollable chips (flex 1) + Add button (shrink 0)
- Swipe down on handle bar (>50px delta) → onDismiss
- Multi-select: chips toggle values in/out of `string[]` arrays
- `bottom: calc(86px + env(safe-area-inset-bottom))` — clears BottomNav
- `.no-scrollbar` class hides scrollbar while keeping scroll

### HypothesisCard
```ts
Props: { hypothesis, index, score: number, onScoreChange: (n: number) => void }
```
- Score state is lifted to InsightsView — no internal useState

### InsightsView
```ts
Props: { claudeResponse, sensationMap?, backHref?, backLabel?, sessionId?, initialConfirmations? }
```
- Owns `confirmations: Record<string, number>` state (keyed by emotion name)
- Initializes from `initialConfirmations` if non-empty, else seeds from confidence defaults
- Debounced 800ms PATCH to `/api/sessions/[sessionId]/confirmations` on score change
- Hypotheses sorted descending by resonance score in real time

### SessionCard
```ts
Props: { session: Session, isFirst?: boolean, isLast?: boolean }
```
- Reads `session.user_confirmations` to display actual user-rated score
- Falls back to confidence-based default if no confirmations saved
- Shows the hypothesis with the highest score as the "top match"

### HistoryList (client component)
```ts
Props: { sessions: Session[] }
```
- Filter options: Today, Yesterday, Past 7 days, Past month, Past 6 months, Past year
- Filters client-side (no refetch), shows session count + active filter label
- Filter icon highlights in terracotta when a filter is active

## Navigation

4-tab pill nav (BottomNav): **Map → Insights → History → Profile**

- `/insights` server component redirects to `/insights/[latest-session-id]`
- Switching tabs and returning to Insights always shows the latest analysis

## DB Schema

- **sessions**: `id`, `user_id`, `created_at`, `sensation_map JSONB`, `claude_response JSONB`, `user_confirmations JSONB`
  - `user_confirmations`: `Record<string, number>` — `{ "Anxiety": 7, "Excitement": 3 }`
- **patterns**: `id`, `user_id`, `generated_at`, `insight TEXT`, `sessions_referenced UUID[]`
- RLS: users see only their own rows

## Key Type Changes

```ts
// RegionDescriptors — multi-select arrays (NOT single strings)
type RegionDescriptors = {
  regionId: BodyRegion
  quality?: string[]    // e.g. ['tight', 'heavy']
  intensity?: string[]  // e.g. ['moderate']
  movement?: string[]   // e.g. ['pulsing', 'spreading']
}

// UserConfirmations — resonance scores keyed by emotion name
type UserConfirmations = Record<string, number>  // { "Anxiety": 7 }
```

## Analyze Flow (complete)

```
POST /api/analyze
  ↓ auth check
  ↓ lib/safety.ts — crisis keywords → return CrisisResponse immediately
  ↓ lib/claude/analyze.ts — claude-sonnet-4-6, temp 0
  ↓ validateResponse() — malformed JSON throws, returns graceful error
  ↓ supabase.from('sessions').insert(...)
  ↓ return { sessionId, claudeResponse }

PATCH /api/sessions/[sessionId]/confirmations
  ↓ auth check
  ↓ verify session belongs to user (RLS via .eq('user_id', user.id))
  ↓ supabase.update({ user_confirmations: { [emotion]: score, ... } })
```

## Body Map Interaction Flow

1. Tap region → DescriptorPanel slides up for that region only
2. Select descriptors (multi-select, capitalized chips)
3. Tap **Add** → panel dismisses, region fills terracotta on silhouette
4. Repeat for other regions; tap a filled region to edit existing descriptors
5. Swipe down on drag handle to dismiss without saving
6. **Analyze** button always visible below map — submits when ≥1 region confirmed

## Remaining Phase 4

1. `app/api/pattern/route.ts` — analyze multiple sessions for recurring patterns
2. `lib/claude/pattern.ts` — pattern prompt + Claude call
3. `components/History/PatternInsight.tsx` — pattern card shown above timeline
4. Profile page improvements (stats, account info)
5. Error boundaries / graceful fallbacks
6. Test on real mobile (iOS Safari + Android Chrome)
7. Deploy: `vercel --prod`, add env vars in Vercel dashboard

## Running Locally

```bash
npm install
# Ensure .env.local has all 4 keys
npm run dev   # http://localhost:3000
```
