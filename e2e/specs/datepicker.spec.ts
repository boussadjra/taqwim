import { expect, test, type Page } from '@playwright/test'

/**
 * The date picker is not on the harness. Vue's playground uses a router
 * (`/datepicker`); the others hang the same view off `#datepicker`. The rest of
 * the assertions are DOM-only, same as `calendar.spec.ts`.
 */
async function open(page: Page, query: Record<string, string> = {}) {
  const params = new URLSearchParams(query)
  const suffix = params.size > 0 ? `?${params}` : ''
  const path = test.info().project.name === 'vue' ? `/datepicker${suffix}` : `/${suffix}#datepicker`
  await page.goto(path)
  await page.locator('.taqwim-datepicker-input').click()
  await page.waitForSelector('[data-taqwim-calendar]')
}

const prevButton = (page: Page) => page.getByRole('button', { name: 'Previous page' })
const nextButton = (page: Page) => page.getByRole('button', { name: 'Next page' })

test.describe('date picker popover', () => {
  test('keeps the input editable and restores focus after keyboard selection or Escape', async ({ page }) => {
    await open(page)
    const input = page.locator('.taqwim-datepicker-input')
    await expect(input).toBeFocused()
    const dialog = page.getByRole('dialog', { name: 'Appointment date' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('id', /\S/)
    const popupId = (await dialog.getAttribute('id'))!
    await expect(input).toHaveAttribute('aria-controls', popupId)
    await input.fill('1445-09-12')
    await input.press('Enter')
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('1445-09-12')

    await input.press('ArrowDown')
    const focusedDay = page.locator('[data-taqwim-calendar-cell-trigger]:focus')
    await expect(focusedDay).toHaveCount(1)
    await focusedDay.press('Escape')
    await expect(input).toBeFocused()
    await expect(input).toHaveAttribute('aria-expanded', 'false')
    await expect(input).not.toHaveAttribute('aria-controls', /./)
    await expect(dialog).toHaveCount(0)

    await input.press('ArrowDown')
    await expect(input).toHaveAttribute('aria-controls', popupId)
    await expect(focusedDay).toHaveCount(1)
    await focusedDay.press('Enter')
    await expect(input).toBeFocused()
    await expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  test('shows prev/next and month/year heading buttons', async ({ page }) => {
    await open(page)

    await expect(prevButton(page)).toBeVisible()
    await expect(nextButton(page)).toBeVisible()
    await expect(page.locator('[data-taqwim-heading="month"]')).toBeVisible()
    await expect(page.locator('[data-taqwim-heading="year"]')).toBeVisible()
  })

  test('pages months without closing the popover', async ({ page }) => {
    await open(page)
    const start = await page.locator('[data-taqwim-heading="month"]').innerText()

    await nextButton(page).click()
    await expect(page.locator('[data-taqwim-calendar]')).toBeVisible()
    await expect(page.locator('[data-taqwim-heading="month"]')).not.toHaveText(start)

    await prevButton(page).click()
    await expect(page.locator('[data-taqwim-heading="month"]')).toHaveText(start)
  })

  test('opens a month grid from the month button', async ({ page }) => {
    await open(page)
    await page.locator('[data-taqwim-heading="month"]').click()

    await expect(page.locator('.taqwim-calendar-picker')).toBeVisible()
    await expect(page.locator('[data-taqwim-calendar]')).toBeVisible()
  })

  test('opens a year grid from the year button', async ({ page }) => {
    await open(page)
    await page.locator('[data-taqwim-heading="year"]').click()

    await expect(page.locator('.taqwim-calendar-picker-grid button').first()).toHaveText('1343')
    await expect(page.locator('[data-taqwim-calendar]')).toBeVisible()
  })

  test('closes when clicking outside', async ({ page }) => {
    await open(page)

    // The playground chrome is outside the picker in every adapter.
    await page.locator('.pg-header strong').click()

    await expect(page.locator('[data-taqwim-calendar]')).toHaveCount(0)
  })

  test('selects and formats dates with the Civil calendar system', async ({ page }) => {
    // The picker opens at today; keep the fixture month visible on future runs.
    await page.clock.setFixedTime(new Date('2026-08-24T12:00:00Z'))
    await open(page, { calendar: 'islamic-civil' })

    const civilDate = page.locator('[data-value="1448-03-10"]')
    await expect(civilDate).toHaveAttribute('aria-label', /Monday, 10 Rabi' al-awwal 1448/)

    await civilDate.click()
    await expect(page.locator('.taqwim-datepicker-input')).toHaveValue('1448-03-10')
  })
})
