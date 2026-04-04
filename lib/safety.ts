import { CrisisResponse } from './types'

const CRISIS_KEYWORDS = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
  'self-harm', 'self harm', 'hurt myself', 'cutting myself',
  'overdose', 'no reason to live', 'not worth living', 'better off dead',
]

export const CRISIS_RESPONSE: CrisisResponse = {
  isCrisis: true,
  message:
    "It sounds like you might be going through something really painful right now. You don't have to face this alone — please reach out to one of these resources.",
  resources: [
    {
      name: 'Crisis Services Canada',
      contact: '1-833-456-4566',
      url: 'https://www.crisisservicescanada.ca',
    },
    {
      name: 'Kids Help Phone',
      contact: '1-800-668-6868',
      url: 'https://kidshelpphone.ca',
    },
    {
      name: 'Crisis Text Line',
      contact: 'Text HOME to 686868',
      url: 'https://www.crisistextline.ca',
    },
  ],
}

export function checkForCrisis(text: string): CrisisResponse | null {
  const lower = text.toLowerCase()
  const triggered = CRISIS_KEYWORDS.some(kw => lower.includes(kw))
  return triggered ? CRISIS_RESPONSE : null
}
