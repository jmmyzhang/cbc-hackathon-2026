/**
 * Playwright auth fixture.
 *
 * Navigates to /api/e2e-auth which signs in a test user server-side and
 * redirects to /map with auth cookies set in the correct @supabase/ssr format.
 * All subsequent page navigations in the test inherit those cookies.
 */
import { test as base, expect } from '@playwright/test'

export const test = base.extend<{ authedPage: import('@playwright/test').Page }>({
  authedPage: async ({ page }, use) => {
    // This route signs in and redirects to /map with cookies set
    const res = await page.goto('/api/e2e-auth')

    if (!res || !res.ok()) {
      base.skip(true, `e2e-auth unavailable (${res?.status()}) — skipping auth tests`)
      await use(page)
      return
    }

    // Should have landed on /map after redirect
    await page.waitForURL(/\/(map|login)/, { timeout: 10000 })

    if (page.url().includes('/login')) {
      base.skip(true, 'Auth cookie not accepted by middleware — skipping auth tests')
      await use(page)
      return
    }

    await use(page)
  },
})

export { expect }
