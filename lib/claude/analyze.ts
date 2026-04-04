import Anthropic from '@anthropic-ai/sdk'
import { SensationMap, ClaudeAnalysisResponse } from '../types'
import { SYSTEM_PROMPT, buildUserMessage } from './prompts'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function analyzeMap(map: SensationMap): Promise<ClaudeAnalysisResponse> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1600,
    temperature: 0,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage(map) }],
  })

  const raw = message.content.find(b => b.type === 'text')?.text ?? ''

  let parsed: unknown
  try {
    // Strip any accidental markdown fences
    const json = raw.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim()
    parsed = JSON.parse(json)
  } catch {
    throw new Error(`Claude returned invalid JSON: ${raw.slice(0, 200)}`)
  }

  return validateResponse(parsed)
}

function validateResponse(raw: unknown): ClaudeAnalysisResponse {
  if (
    typeof raw !== 'object' || raw === null ||
    !Array.isArray((raw as ClaudeAnalysisResponse).hypotheses) ||
    (raw as ClaudeAnalysisResponse).hypotheses.length === 0
  ) {
    throw new Error('Claude response missing required hypotheses array')
  }

  const r = raw as ClaudeAnalysisResponse

  const hypotheses = r.hypotheses.map(h => ({
    emotion: String(h.emotion ?? ''),
    confidence: (['high', 'medium', 'low'].includes(h.confidence) ? h.confidence : 'medium') as 'high' | 'medium' | 'low',
    explanation: String(h.explanation ?? ''),
    body_connection: String(h.body_connection ?? ''),
  }))

  return {
    hypotheses,
    how_you_felt: String(r.how_you_felt ?? ''),
    possible_causes: Array.isArray(r.possible_causes) ? r.possible_causes.map(String) : [],
    symptoms: Array.isArray(r.symptoms) ? r.symptoms.map(String) : [],
    reflection_prompt: String(r.reflection_prompt ?? ''),
    medical_note: r.medical_note ?? null,
  }
}
