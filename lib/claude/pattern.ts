import Anthropic from '@anthropic-ai/sdk'
import { Session } from '../types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export type PatternResult = {
  insight: string
  sessions_referenced: string[]
}

const PATTERN_SYSTEM_PROMPT = `You find recurring patterns between physical sensations and emotions across body-scan sessions.

Find ONE pattern: a recurring link between a specific body sensation and a highly-rated emotion (7+/10).

Rules:
- One warm, specific sentence referencing the body region, descriptor, and emotion.
- Use "often" or "tends to", never certainty.
- Example: "You often feel heaviness in your chest before rating Anxiety 8+/10"
- No em dashes or en dashes. No therapy or medical references.
- Return ONLY JSON: {"insight":"..."}
- No prose outside the JSON.`

function toArr(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String)
  if (typeof v === 'string' && v) return [v]
  return []
}

function buildPatternMessage(sessions: Session[]): string {
  const rows = sessions.map(s => {
    const regions = s.sensation_map.regions.map(r => {
      const descs = [...toArr(r.quality), ...toArr(r.intensity), ...toArr(r.movement)]
      return `${r.regionId}(${descs.join(',') || '-'})`
    }).join('; ')

    const scores = (s.claude_response?.hypotheses ?? [])
      .map(h => {
        const sc = s.user_confirmations?.[h.emotion]
        return sc != null ? `${h.emotion}:${sc}` : null
      })
      .filter(Boolean)
      .join(', ')

    return `- ${regions} | ${scores || 'no scores'}`
  })

  return `${sessions.length} sessions:\n${rows.join('\n')}`
}

export async function analyzePatterns(sessions: Session[]): Promise<PatternResult> {
  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20250414',
    max_tokens: 150,
    temperature: 0,
    system: PATTERN_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildPatternMessage(sessions) }],
  })

  const raw = message.content.find(b => b.type === 'text')?.text ?? ''

  let parsed: { insight?: string }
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
    sessions_referenced: [],
  }
}
