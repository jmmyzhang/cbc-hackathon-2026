import { test, expect } from '@playwright/test'

test.describe('Crisis page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/crisis')
  })

  test('renders supportive message and crisis resources', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /alone/i })).toBeVisible()
    // Use role+name to avoid strict-mode conflict with SafetyBanner links
    await expect(page.getByRole('link', { name: /988 Suicide & Crisis Lifeline/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Crisis Text Line — Text HOME to 741741 (opens in new tab)' })).toBeVisible()
  })

  test('crisis resource links open correct URLs', async ({ page }) => {
    const lifeline = page.getByRole('link', { name: /988 Suicide & Crisis Lifeline/i })
    await expect(lifeline).toHaveAttribute('href', 'https://988lifeline.org')
    await expect(lifeline).toHaveAttribute('target', '_blank')

    const textLine = page.getByRole('link', { name: 'Crisis Text Line — Text HOME to 741741 (opens in new tab)' })
    await expect(textLine).toHaveAttribute('href', 'https://www.crisistextline.org')
    await expect(textLine).toHaveAttribute('target', '_blank')
  })

  test('return to BodyMap link navigates to /map', async ({ page }) => {
    await page.getByRole('link', { name: 'Return to BodyMap' }).click()
    // Will redirect to /login if unauthenticated — that's correct middleware behaviour
    await expect(page).toHaveURL(/\/(map|login)/)
  })
})
