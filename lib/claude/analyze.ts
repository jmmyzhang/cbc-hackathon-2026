import Anthropic from '@anthropic-ai/sdk'
import type { SensationMap, ClaudeAnalysisResponse } from '@/lib/types'
import { ANALYZE_SYSTEM_PROMPT } from './prompts'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function isValidResponse(data: unknown): data is ClaudeAnalysisResponse {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>

  if (!Array.isArray(d.hypotheses) || d.hypotheses.length === 0 || d.hypotheses.length > 3) return false

  for (const h of d.hypotheses as unknown[]) {
    if (!h || typeof h !== 'object') return false
    const hyp = h as Record<string, unknown>
    if (typeof hyp.emotion !== 'string') return false
    if (!['low', 'medium', 'high'].includes(hyp.confidence as string)) return false
    if (typeof hyp.explanation !== 'string') return false
    if (typeof hyp.body_connection !== 'string') return false
  }

  if (typeof d.reflection_prompt !== 'string') return false
  if (d.medical_note !== null && typeof d.medical_note !== 'string') return false

  return true
}

export async function analyzeSensations(map: SensationMap): Promise<ClaudeAnalysisResponse> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    temperature: 0,
    system: ANALYZE_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: JSON.stringify(map),
      },
    ],
  })

  const block = message.content[0]
  if (block.type !== 'text') {
    throw new Error('Unexpected response type from Claude')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(block.text)
  } catch {
    throw new Error('Claude returned malformed JSON')
  }

  if (!isValidResponse(parsed)) {
    throw new Error('Claude response did not match expected schema')
  }

  return parsed
}
