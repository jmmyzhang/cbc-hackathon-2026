# Soma

A mobile-first PWA for neurodivergent individuals (ADHD, autism) who experience alexithymia — difficulty identifying and naming emotions. Instead of asking "how do you feel?", Soma starts with body sensations and works toward emotional awareness.

## How it works

1. Tap body regions on an interactive front/back silhouette
2. Select sensation descriptors (quality, intensity, movement) for each region
3. Claude analyzes the sensation map and suggests 2–4 emotional hypotheses — framed as possibilities, never diagnoses
4. Rate each hypothesis on a 1–10 resonance scale; scores are saved automatically
5. Browse past sessions in the history timeline
6. View a pattern summary across all sessions on the profile page

## Features

- Magic link authentication (no passwords)
- Interactive SVG body map with front and back views
- Per-region descriptor selection (quality, intensity, movement)
- Claude AI emotional hypothesis generation (server-side only)
- Crisis keyword detection before every Claude call — redirects to safety resources
- Resonance scoring with debounced write-back to the database
- Session history with filter chips (Today, Yesterday, Past 7 days, etc.)
- Pattern and summary analysis across sessions
- Installable as a PWA on iOS and Android
- Always-visible crisis banner (988 Lifeline, Crisis Text Line)

## Tech stack

Next.js 16 · TypeScript · Tailwind CSS · MUI · Supabase · Anthropic SDK · Vercel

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

## Environment variables

| Variable | Used by |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + server |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only |
| `ANTHROPIC_API_KEY` | Server only |

## Important

- This app is **not a medical or therapeutic tool**
- Crisis resources are always visible (988 Lifeline, Crisis Text Line)
- All Claude calls are server-side only — API keys never reach the browser
- RLS is enforced — users can only access their own data

See [CLAUDE.md](./CLAUDE.md) for full specs, file structure, and design tokens.
