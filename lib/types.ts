// Soma — Shared TypeScript Types

export type BodyRegion =
  | 'head'
  | 'neck'
  | 'chest'
  | 'left-shoulder'
  | 'right-shoulder'
  | 'left-arm'
  | 'right-arm'
  | 'stomach'
  | 'left-hand'
  | 'right-hand'
  | 'upper-back'
  | 'lower-back'
  | 'hips'
  | 'left-leg'
  | 'right-leg'
  | 'left-foot'
  | 'right-foot'

export const BODY_REGIONS: BodyRegion[] = [
  'head', 'neck', 'chest', 'left-shoulder', 'right-shoulder',
  'left-arm', 'right-arm', 'stomach', 'left-hand', 'right-hand',
  'upper-back', 'lower-back', 'hips', 'left-leg', 'right-leg', 'left-foot', 'right-foot',
]

export const DESCRIPTOR_OPTIONS = {
  quality: [
    'tight', 'heavy', 'buzzing', 'sharp', 'dull', 'warm',
    'cold', 'empty', 'full', 'fluttery', 'knotted', 'numb',
  ],
  intensity: [
    'barely noticeable', 'mild', 'moderate', 'strong', 'overwhelming',
  ],
  movement: [
    'still', 'pulsing', 'spreading', 'contracting', 'radiating',
  ],
} as const

export type DescriptorCategory = keyof typeof DESCRIPTOR_OPTIONS

export type RegionDescriptors = {
  regionId: BodyRegion
  quality?: string[]
  intensity?: string[]
  movement?: string[]
}

export type SensationMap = {
  regions: RegionDescriptors[]
  notes?: string  // optional free-text (checked for crisis keywords before Claude)
}

// Claude response types
export type ConfidenceLevel = 'low' | 'medium' | 'high'

export type ClaudeHypothesis = {
  emotion: string
  confidence: ConfidenceLevel
  explanation: string
  body_connection: string
}

export type ClaudeAnalysisResponse = {
  hypotheses: ClaudeHypothesis[]
  how_you_felt: string
  possible_causes: string[]
  symptoms: string[]
  reflection_prompt: string
  medical_note: string | null
}

// Resonance scores per emotion (stored in user_confirmations JSONB)
// e.g. { "Anxiety": 7, "Excitement": 3 }
export type UserConfirmations = Record<string, number>

// DB row types
export type Session = {
  id: string
  user_id: string
  created_at: string
  sensation_map: SensationMap
  claude_response: ClaudeAnalysisResponse
  user_confirmations: UserConfirmations
}

export type Pattern = {
  id: string
  user_id: string
  generated_at: string
  insight: string
  sessions_referenced: string[]
}

// Summary report types
export type SummaryStats = {
  sessionCount: number
  dateRange: { from: string; to: string }
  topEmotions: { emotion: string; avgScore: number; count: number }[]
  topRegions: { regionId: string; count: number }[]
}

export type SummaryResponse = {
  stats: SummaryStats
  narrative: string
}

// Crisis safety
export type CrisisResource = {
  name: string
  contact: string
  url: string
}

export type CrisisResponse = {
  isCrisis: true
  message: string
  resources: CrisisResource[]
}

// API route response shapes
export type AnalyzeSuccessResponse = {
  sessionId: string
  claudeResponse: ClaudeAnalysisResponse
}

export type AnalyzeErrorResponse = {
  error: string
}

export type AnalyzeResponse = AnalyzeSuccessResponse | CrisisResponse | AnalyzeErrorResponse
