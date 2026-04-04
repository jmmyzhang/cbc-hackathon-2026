import Anthropic from '@anthropic-ai/sdk'
import { Session } from '../types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export type PatternResult = {
  insight: string
  sessions_referenced: string[]
}

const PATTERN_SYSTEM_PROMPT = `You are a compassionate body-awareness guide helping people with alexithymia notice recurring patterns between their physical sensations and emotional states.

You will receive data from multiple body-scan sessions. Each session contains:
- Body regions and descriptors the user selected
- The emotional hypotheses that were suggested
- The resonance scores the user gave each hypothesis (1–10, higher = stronger match)

Your job is to find ONE compelling pattern — a recurring link between a specific physical sensation and a highly-rated emotion. Focus on:
- Sensations that appear in the same body region across multiple sessions
- Emotions that consistently receive high resonance scores (7+)
- Connections between specific descriptors (e.g. "heavy", "tight") and specific emotions

Rules:
- Be warm and specific. Reference the actual body region, descriptor, and emotion.
- Use "often" or "tends to". Never absolute certainty.
- Keep it to ONE clear sentence, like: "You often feel heaviness in your chest before rating Anxiety 8+/10"
- The sentence should feel like a personal insight, not a clinical observation.
- Do NOT use em dashes or en dashes. Use commas, periods, or "to" instead.
- Do NOT mention therapy, diagnosis, or medical conditions.
- Return ONLY valid JSON matching the schema below. No prose outside the JSON.

Response schema:
{
  "insight": "string (one clear pattern sentence)",
  "session_ids": ["string (IDs of sessions that support this pattern)"]
}`

function toArr(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String)
  if (typeof v === 'string' && v) return [v]
  return []
}

function buildPatternMessage(sessions: Session[]): string {
  const entries = sessions.map((s, i) => {
    const regions = s.sensation_map.regions.map(r => {
      const q = toArr(r.quality)
      const int = toArr(r.intensity)
      const m = toArr(r.movement)
      const parts = [
        q.length && `quality: ${q.join(', ')}`,
        int.length && `intensity: ${int.join(', ')}`,
        m.length && `movement: ${m.join(', ')}`,
      ].filter(Boolean).join(', ')
      return `    ${r.regionId}: ${parts || 'selected'}`
    }).join('\n')

    const hypotheses = (s.claude_response?.hypotheses ?? []).map(h => {
      const score = s.user_confirmations?.[h.emotion]
      const scoreStr = score != null ? ` → user rated ${score}/10` : ' → not rated'
      return `    ${h.emotion} (${h.confidence})${scoreStr}`
    }).join('\n')

    return `Session ${i + 1} [${s.id}] — ${new Date(s.created_at).toLocaleDateString()}:
  Regions:\n${regions}
  Emotions:\n${hypotheses}`
  })

  return `Here are ${sessions.length} body-scan sessions from this user:\n\n${entries.join('\n\n')}`
}

export async function analyzePatterns(sessions: Session[]): Promise<PatternResult> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    temperature: 0,
    system: PATTERN_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildPatternMessage(sessions) }],
  })

  const raw = message.content.find(b => b.type === 'text')?.text ?? ''

  let parsed: { insight?: string; session_ids?: string[] }
  try {
    const json = raw.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim()
    parsed = JSON.parse(json)
  } catch {
    throw new Error(`Claude returned invalid JSON for pattern analysis: ${raw.slice(0, 200)}`)
  }

  if (!parsed.insight || typeof parsed.insight !== 'string') {
    throw new Error('Pattern response missing insight field')
  }

  return {
    insight: parsed.insight.replace(/[\u2013\u2014]/g, '-'),
    sessions_referenced: Array.isArray(parsed.session_ids) ? parsed.session_ids : [],
  }
}
