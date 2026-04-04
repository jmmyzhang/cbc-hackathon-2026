import { test, expect } from '@playwright/test'

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('renders branding and disclaimer', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'BodyMap' })).toBeVisible()
    await expect(page.getByText(/not a medical or therapeutic tool/).first()).toBeVisible()
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Send magic link')).toBeVisible()
  })

  test('submit button is disabled with empty email', async ({ page }) => {
    await expect(page.getByLabel('Send magic link')).toBeDisabled()
  })

  test('submit button enables when email and acceptance are provided', async ({ page }) => {
    await page.getByLabel('Email address').fill('test@example.com')
    // Acceptance checkbox must also be ticked
    await page.getByRole('checkbox').click()
    await expect(page.getByLabel('Send magic link')).toBeEnabled()
  })

  test('shows confirmation state after submit', async ({ page }) => {
    // Intercept Supabase OTP request so we don't need real credentials
    await page.route('**/auth/v1/otp**', route =>
      route.fulfill({ status: 200, body: JSON.stringify({}) })
    )

    await page.getByLabel('Email address').fill('test@example.com')
    await page.getByRole('checkbox').click()
    await page.getByLabel('Send magic link').click()
    await expect(page.getByText('Check your email')).toBeVisible()
    await expect(page.getByText('test@example.com')).toBeVisible()
  })

  test('shows error message on auth failure', async ({ page }) => {
    await page.route('**/auth/v1/otp**', route =>
      route.fulfill({
        status: 429,
        body: JSON.stringify({ error: 'Too many requests' }),
      })
    )

    await page.getByLabel('Email address').fill('test@example.com')
    await page.getByRole('checkbox').click()
    await page.getByLabel('Send magic link').click()
    await expect(page.getByRole('alert').first()).toBeVisible()
  })

  test('safety banner is visible with crisis links', async ({ page }) => {
    await expect(page.getByLabel('Call or text 988 — 988 Suicide and Crisis Lifeline (opens in new tab)')).toBeVisible()
    await expect(page.getByLabel('Text HOME to 741741 — Crisis Text Line (opens in new tab)')).toBeVisible()
  })
})
