import Anthropic from '@anthropic-ai/sdk'
import { Session, SummaryStats } from '../types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const CONFIDENCE_DEFAULT: Record<string, number> = { high: 8, medium: 5, low: 3 }

export function computeStats(sessions: Session[]): SummaryStats {
  // Top emotions: average resonance score across all sessions
  const emotionData: Record<string, { scores: number[]; count: number }> = {}
  for (const s of sessions) {
    for (const h of s.claude_response?.hypotheses ?? []) {
      if (!emotionData[h.emotion]) emotionData[h.emotion] = { scores: [], count: 0 }
      const score = s.user_confirmations?.[h.emotion] ?? CONFIDENCE_DEFAULT[h.confidence] ?? 5
      emotionData[h.emotion].scores.push(score)
      emotionData[h.emotion].count++
    }
  }
  const topEmotions = Object.entries(emotionData)
    .map(([emotion, { scores, count }]) => ({
      emotion,
      avgScore: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
      count,
    }))
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 3)

  // Top regions: count occurrences across all sessions
  const regionCount: Record<string, number> = {}
  for (const s of sessions) {
    for (const r of s.sensation_map?.regions ?? []) {
      regionCount[r.regionId] = (regionCount[r.regionId] ?? 0) + 1
    }
  }
  const topRegions = Object.entries(regionCount)
    .map(([regionId, count]) => ({ regionId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  // Date range (sessions assumed newest-first from DB)
  const dates = sessions.map(s => s.created_at).sort()

  return {
    sessionCount: sessions.length,
    dateRange: { from: dates[0], to: dates[dates.length - 1] },
    topEmotions,
    topRegions,
  }
}

export async function generateSummaryNarrative(stats: SummaryStats): Promise<string> {
  const emotionList = stats.topEmotions
    .map(e => `${e.emotion} (avg ${e.avgScore}/10, ${e.count}×)`)
    .join(', ')
  const regionList = stats.topRegions
    .map(r => `${r.regionId} (${r.count}×)`)
    .join(', ')

  const from = new Date(stats.dateRange.from).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const to = new Date(stats.dateRange.to).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  const userMessage =
    `I've been tracking body sensations across ${stats.sessionCount} sessions (${from} to ${to}).\n\n` +
    `Top emotions by resonance: ${emotionList}\n` +
    `Most activated body regions: ${regionList}\n\n` +
    `Write a brief 2–3 sentence reflection on what these patterns might suggest. Focus on self-awareness and patterns, not medical advice.`

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    temperature: 0,
    system:
      'You are a body-awareness tool that summarises emotional patterns from session data. ' +
      'Write a plain 2-3 sentence observation. ' +
      'Do not use em-dashes, emojis, markdown, asterisks, headers, or bullet points. ' +
      'Do not use the pattern "not X, but Y". ' +
      'Do not use filler phrases like "it makes sense", "it\'s understandable", "be gentle with yourself", or "that\'s a lot to carry". ' +
      'Do not give medical advice or make clinical diagnoses. ' +
      'Use neutral, direct language.',
    messages: [{ role: 'user', content: userMessage }],
  })

  const text = message.content.find(b => b.type === 'text')?.text ?? ''
  if (!text) throw new Error('Claude returned empty response')
  return text
}
