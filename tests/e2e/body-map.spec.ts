import { test, expect } from '../fixtures/auth'

/**
 * Body map UI tests — run on /map with a real Supabase test user session.
 * The auth fixture creates a test user and injects auth cookies so the
 * Next.js middleware passes the request through to /map.
 */

/** Click a region, select a chip, then commit with Add. */
async function fillRegion(page: import('@playwright/test').Page, regionSelector: string) {
  const region = page.locator(regionSelector).first()
  await region.waitFor({ state: 'visible' })
  await region.click()

  // Must select at least one chip — Add is disabled otherwise
  const firstChip = page.getByRole('button', { name: 'tight' })
  await firstChip.waitFor({ state: 'visible', timeout: 8000 })
  await firstChip.click()

  const addBtn = page.getByRole('button', { name: 'Add' })
  await addBtn.waitFor({ state: 'visible', timeout: 5000 })
  await addBtn.click()

  // Wait for panel to dismiss (activeRegion cleared)
  await firstChip.waitFor({ state: 'hidden', timeout: 5000 })
}

test.describe('Body map UI (with mocked auth)', () => {
  test.beforeEach(async ({ authedPage: page }) => {
    await page.goto('/map')
    await expect(page).toHaveURL('/map', { timeout: 10000 })
  })

  test('renders body map heading and instruction', async ({ authedPage: page }) => {
    await expect(page.getByRole('heading', { name: 'Body Map' })).toBeVisible()
    await expect(page.getByText('Tap the regions where you feel something right now.')).toBeVisible()
  })

  test('SVG body silhouette is visible', async ({ authedPage: page }) => {
    await expect(page.getByLabel('Front body map — tap to select, long press to remove').first()).toBeVisible()
  })

  test('tapping a region then adding fills it', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await expect(chest).toHaveAttribute('aria-pressed', 'false')

    await fillRegion(page, '[aria-label*="Chest"]')

    await expect(chest).toHaveAttribute('aria-pressed', 'true')
  })

  test('long-pressing a filled region removes it', async ({ authedPage: page }) => {
    await fillRegion(page, '[aria-label*="Chest"]')
    const chest = page.locator('[aria-label*="Chest"]').first()
    await expect(chest).toHaveAttribute('aria-pressed', 'true')

    // Long-press to remove (700ms hold)
    await chest.dispatchEvent('pointerdown')
    await page.waitForTimeout(700)
    await chest.dispatchEvent('pointerup')
    await expect(chest).toHaveAttribute('aria-pressed', 'false')
  })

  test('multiple regions can be filled simultaneously', async ({ authedPage: page }) => {
    await fillRegion(page, '[aria-label*="Chest"]')
    await fillRegion(page, '[aria-label*="Head"]')

    await expect(page.locator('[aria-label*="Chest"]').first()).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('[aria-label*="Head"]').first()).toHaveAttribute('aria-pressed', 'true')
  })

  test('descriptor panel appears when a region is tapped', async ({ authedPage: page }) => {
    const chest = page.locator('[aria-label*="Chest"]').first()
    await chest.waitFor({ state: 'visible' })
    await chest.click()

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

  test('Analyze button submits and navigates to insights', async ({ authedPage: page }) => {
    await page.route('/api/analyze', async route => {
      await new Promise(r => setTimeout(r, 200))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sessionId: 'test-session-123',
          claudeResponse: {
            hypotheses: [{ emotion: 'quiet anxiety', confidence: 'medium', explanation: 'test', body_connection: 'test' }],
            how_you_felt: 'Your body seems to be holding some tension.',
            possible_causes: [],
            symptoms: [],
            reflection_prompt: 'Is there something upcoming?',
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

    const addBtn2 = page.getByRole('button', { name: 'Add' })
    await addBtn2.waitFor({ state: 'visible', timeout: 5000 })
    await addBtn2.click()

    const analyzeBtn = page.getByRole('button', { name: /analyze/i })
    await analyzeBtn.waitFor({ state: 'visible' })
    await analyzeBtn.click()

    await expect(page.getByRole('status')).toBeVisible()
    await expect(page).toHaveURL('/insights/test-session-123', { timeout: 10000 })
  })

  test('crisis response redirects to /crisis page', async ({ authedPage: page }) => {
    await page.route('/api/analyze', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ isCrisis: true, message: 'Real support is available.', resources: [] }),
      })
    )

    // Fill a region using the shared helper (waits for panel to fully close)
    await fillRegion(page, '[aria-label*="Chest"]')

    // Verify region is filled before submitting
    await expect(page.locator('[aria-label*="Chest"]').first()).toHaveAttribute('aria-pressed', 'true')

    const analyzeBtnCrisis = page.getByRole('button', { name: /analyze/i })
    await analyzeBtnCrisis.waitFor({ state: 'visible' })
    await analyzeBtnCrisis.click()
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

    const addBtnErr = page.getByRole('button', { name: 'Add' })
    await addBtnErr.waitFor({ state: 'visible', timeout: 5000 })
    await addBtnErr.click()
    await page.getByRole('button', { name: /analyze/i }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByText('Analysis failed. Please try again.')).toBeVisible()
  })
})
