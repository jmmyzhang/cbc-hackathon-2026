import { test, expect } from '../fixtures/auth'

/**
 * Body map UI tests — run on /map with a real Supabase test user session.
 * The auth fixture creates a test user and injects auth cookies so the
 * Next.js middleware passes the request through to /map.
 */

test.describe('Body map UI (with mocked auth)', () => {
  test.beforeEach(async ({ authedPage: page }) => {
    await page.goto('/map')
    // Confirm we landed on /map, not redirected to /login
    await expect(page).toHaveURL('/map', { timeout: 10000 })
  })

  test('renders body map heading and instruction', async ({ authedPage: page }) => {
    await expect(page.getByRole('heading', { name: 'Body Map' })).toBeVisible()
    await expect(page.getByText('Tap the regions where you feel something right now.')).toBeVisible()
  })

  test('SVG body silhouette is visible', async ({ authedPage: page }) => {
    await expect(page.getByLabel('Front body map — tap regions to select').first()).toBeVisible()
  })

  test('tapping a region selects it', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })

    // Initially not pressed
    await expect(chest).toHaveAttribute('aria-pressed', 'false')

    await chest.click()
    await expect(chest).toHaveAttribute('aria-pressed', 'true')
  })

  test('tapping selected region deselects it', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })

    await chest.click()
    await expect(chest).toHaveAttribute('aria-pressed', 'true')

    await chest.click()
    await expect(chest).toHaveAttribute('aria-pressed', 'false')
  })

  test('multiple regions can be selected simultaneously', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    const head = page.locator('[aria-label*="Head"]').first()

    await chest.waitFor({ state: 'visible' })
    await chest.click()
    await head.click()

    await expect(chest).toHaveAttribute('aria-pressed', 'true')
    await expect(head).toHaveAttribute('aria-pressed', 'true')
  })

  test('descriptor panel appears when a region is selected', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

    // Descriptor panel should slide up
    await expect(page.getByText('Quality')).toBeVisible()
    await expect(page.getByText('Intensity')).toBeVisible()
    await expect(page.getByText('Movement')).toBeVisible()
  })

  test('descriptor chips are selectable', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

    const tightChip = page.getByRole('button', { name: 'tight' })
    await tightChip.waitFor({ state: 'visible' })
    await expect(tightChip).toHaveAttribute('aria-pressed', 'false')

    await tightChip.click()
    await expect(tightChip).toHaveAttribute('aria-pressed', 'true')
  })

  test('Analyze button submits and shows loading spinner', async ({ authedPage: page }) => {
    // Mock the analyze API
    await page.route('/api/analyze', async route => {
      await new Promise(r => setTimeout(r, 200))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sessionId: 'test-session-123',
          claudeResponse: {
            hypotheses: [
              {
                emotion: 'quiet anxiety',
                confidence: 'medium',
                explanation: 'The tightness in your chest sometimes accompanies worry.',
                body_connection: 'Chest tightness often appears when the nervous system is activated.',
              },
            ],
            reflection_prompt: 'Is there something upcoming that feels uncertain?',
            medical_note: null,
          },
        }),
      })
    })

    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

    const tightChip = page.getByRole('button', { name: 'tight' })
    await tightChip.waitFor({ state: 'visible' })
    await tightChip.click()

    const analyzeBtn = page.getByRole('button', { name: /analyze/i })
    await analyzeBtn.waitFor({ state: 'visible' })
    await analyzeBtn.click()

    // Loading spinner should appear
    await expect(page.getByRole('status')).toBeVisible()

    // Should navigate to results page
    await expect(page).toHaveURL('/results/test-session-123', { timeout: 10000 })
  })

  test('crisis response redirects to /crisis page', async ({ authedPage: page }) => {
    await page.route('/api/analyze', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          isCrisis: true,
          message: 'Real support is available.',
          resources: [],
        }),
      })
    )

    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

    const tightChip = page.getByRole('button', { name: 'tight' })
    await tightChip.waitFor({ state: 'visible' })
    await tightChip.click()

    await page.getByRole('button', { name: /analyze/i }).click()
    await expect(page).toHaveURL('/crisis', { timeout: 10000 })
  })

  test('API error shows inline error message', async ({ authedPage: page }) => {
    await page.route('/api/analyze', route =>
      route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Analysis failed. Please try again.' }),
      })
    )

    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

    const tightChip = page.getByRole('button', { name: 'tight' })
    await tightChip.waitFor({ state: 'visible' })
    await tightChip.click()

    await page.getByRole('button', { name: /analyze/i }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByText('Analysis failed. Please try again.')).toBeVisible()
  })
})
