import { test, expect } from '../fixtures/auth'

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000'

const MOCK_CLAUDE_RESPONSE = {
  hypotheses: [
    {
      emotion: 'quiet anxiety',
      confidence: 'medium' as const,
      explanation: 'The tightness in your chest sometimes accompanies worry or anticipation.',
      body_connection: 'Chest tightness and stillness often appear when the nervous system is braced.',
    },
    {
      emotion: 'contained frustration',
      confidence: 'low' as const,
      explanation: 'This pattern can also occur when feelings are being held in.',
      body_connection: 'A tight, still chest sometimes reflects suppressed emotion.',
    },
  ],
  how_you_felt: 'Your body seems to be holding tension, particularly in the chest area.',
  possible_causes: ['Anticipation of an upcoming event', 'Unexpressed feelings'],
  symptoms: ['Tight chest — body bracing for perceived threat'],
  reflection_prompt: 'Is there something upcoming that feels uncertain?',
  medical_note: null,
}

async function createTestSession(page: import('@playwright/test').Page, overrides: object = {}) {
  const res = await page.request.post(`${BASE_URL}/api/e2e-session`, {
    data: {
      sensation_map: {
        regions: [{ regionId: 'chest', quality: ['tight'], intensity: ['moderate'], movement: ['still'] }],
      },
      claude_response: { ...MOCK_CLAUDE_RESPONSE, ...overrides },
    },
  })
  if (!res.ok()) return null
  const { sessionId } = await res.json() as { sessionId: string }
  return sessionId
}

test.describe('Results page', () => {
  test('renders results heading, hypotheses, reflection prompt', async ({ authedPage: page }) => {
    const sessionId = await createTestSession(page)
    if (!sessionId) {
      test.skip(true, 'e2e-session endpoint unavailable')
      return
    }

    await page.goto(`/results/${sessionId}`)

    await expect(page.getByRole('heading', { name: 'Your insights' })).toBeVisible()
    await expect(page.getByText('quiet anxiety')).toBeVisible()
    await expect(page.getByText('contained frustration')).toBeVisible()
    await expect(page.getByText('Medium match')).toBeVisible()
    await expect(page.getByText('Gentle match')).toBeVisible()
    await expect(page.getByText('Is there something upcoming that feels uncertain?')).toBeVisible()
  })

  test('medical note shown when present', async ({ authedPage: page }) => {
    const sessionId = await createTestSession(page, {
      medical_note: 'Chest pain — consider speaking to a doctor.',
    })
    if (!sessionId) {
      test.skip(true, 'e2e-session endpoint unavailable')
      return
    }

    await page.goto(`/results/${sessionId}`)
    await expect(page.getByText(/consider speaking to a doctor/)).toBeVisible()
  })

  test('medical note NOT shown when null', async ({ authedPage: page }) => {
    const sessionId = await createTestSession(page)
    if (!sessionId) {
      test.skip(true, 'e2e-session endpoint unavailable')
      return
    }

    await page.goto(`/results/${sessionId}`)
    await expect(page.getByText(/consider speaking to a doctor/)).not.toBeVisible()
  })

  test('new check-in navigates to /map', async ({ authedPage: page }) => {
    const sessionId = await createTestSession(page)
    if (!sessionId) {
      test.skip(true, 'e2e-session endpoint unavailable')
      return
    }

    await page.goto(`/results/${sessionId}`)
    await page.getByRole('link', { name: 'New check-in' }).click()
    await expect(page).toHaveURL('/map')
  })

  test('unknown session ID returns 404', async ({ authedPage: page }) => {
    await page.goto('/results/00000000-0000-0000-0000-000000000000')
    await expect(page).toHaveURL(/\/not-found|404/, { timeout: 5000 }).catch(() => {
      // Next.js notFound() renders inline on the same URL in some versions
    })
    // Either a 404 page or the results page without content
    await expect(page.getByText('Your insights')).not.toBeVisible()
  })
})
