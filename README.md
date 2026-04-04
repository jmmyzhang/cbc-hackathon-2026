# Soma

A mobile-first PWA for neurodivergent individuals (ADHD, autism) who experience alexithymia — difficulty identifying and naming emotions. Instead of asking "how do you feel?", Soma starts with body sensations and builds a bridge to your emotional world.

## Core loop

1. Tap body regions on an interactive silhouette
2. Select sensation descriptors (quality, intensity, movement) for each region
3. Claude suggests 2–3 emotional hypotheses — framed as possibilities, never diagnoses
4. Confirm or dismiss each hypothesis; session is saved
5. View patterns across past sessions

## Tech stack

Next.js 14 · TypeScript · Tailwind CSS · Supabase · Anthropic SDK · Vercel

## Getting started

```bash
git clone <repo-url>
cd cbc-hackathon-2026
npm install
```

**Get `.env.local` from a teammate.** It contains the Supabase and Anthropic API keys (not committed to git).

```bash
npm run dev   # http://localhost:3000
```

## Current build status

| Phase | Status | Description |
|-------|--------|-------------|
| 1 — Foundation | ✅ Done | Next.js, Supabase, types, middleware, layout, auth, stubs |
| 2 — Body map | 🔨 Next | Interactive SVG silhouette + descriptor panel |
| 3 — Claude | ⏳ | Safety check → /api/analyze → session saved |
| 4 — Results + History | ⏳ | Hypothesis cards, session history |
| 5 — Polish + Deploy | ⏳ | Loading states, error handling, Vercel |

See [CLAUDE.md](./CLAUDE.md) for full specs, file structure, design tokens, and per-phase implementation details.

## Important

- This app is **not a medical or therapeutic tool**
- Crisis resources are always visible (988 Lifeline, Crisis Text Line)
- All Claude calls are server-side only — API keys never reach the browser
