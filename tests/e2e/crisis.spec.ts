import { test, expect } from '@playwright/test'

test.describe('Crisis page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/crisis')
  })

  test('renders supportive message and crisis resources', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /alone/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Crisis Services Canada — 1-833-456-4566 (opens in new tab)' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Kids Help Phone — 1-800-668-6868 (opens in new tab)' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Crisis Text Line — Text HOME to 686868 (opens in new tab)' })).toBeVisible()
  })

  test('crisis resource links open correct URLs', async ({ page }) => {
    const canada = page.getByRole('link', { name: 'Crisis Services Canada — 1-833-456-4566 (opens in new tab)' })
    await expect(canada).toHaveAttribute('href', 'https://www.crisisservicescanada.ca')
    await expect(canada).toHaveAttribute('target', '_blank')

    const kids = page.getByRole('link', { name: 'Kids Help Phone — 1-800-668-6868 (opens in new tab)' })
    await expect(kids).toHaveAttribute('href', 'https://kidshelpphone.ca')
    await expect(kids).toHaveAttribute('target', '_blank')

    const textLine = page.getByRole('link', { name: 'Crisis Text Line — Text HOME to 686868 (opens in new tab)' })
    await expect(textLine).toHaveAttribute('href', 'https://www.crisistextline.ca')
    await expect(textLine).toHaveAttribute('target', '_blank')
  })

  test('return to BodyMap link navigates to /map', async ({ page }) => {
    await page.getByRole('link', { name: 'Return to BodyMap' }).click()
    // Will redirect to /login if unauthenticated — that's correct middleware behaviour
    await expect(page).toHaveURL(/\/(map|login)/)
  })
})
