import type { CrisisResponse } from '@/lib/types'

const CRISIS_KEYWORDS = [
  'suicide', 'suicidal', 'kill myself', 'end my life',
  'dont want to be here', "don't want to be here",
  'self harm', 'self-harm', 'cutting', 'overdose',
  'hurt myself', 'not worth living', 'want to die',
]

export function checkForCrisis(input: string): boolean {
  const lower = input.toLowerCase()
  return CRISIS_KEYWORDS.some(kw => lower.includes(kw))
}

export const CRISIS_RESPONSE: CrisisResponse = {
  isCrisis: true,
  message:
    "It sounds like you might be going through something really difficult right now. BodyMap isn't equipped to help with this, but real support is available:",
  resources: [
    {
      name: '988 Suicide & Crisis Lifeline',
      contact: 'Call or text 988',
      url: 'https://988lifeline.org',
    },
    {
      name: 'Crisis Text Line',
      contact: 'Text HOME to 741741',
      url: 'https://www.crisistextline.org',
    },
  ],
}
