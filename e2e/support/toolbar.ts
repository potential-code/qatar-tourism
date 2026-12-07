import { expect, type Page } from '@playwright/test'

/**
 * Switch portal, in the top bar (brief §3 demo toolbar, DEVIATIONS.md #16): the presenter signs
 * in once, then switches between the seeded personas, trainers and admin as the walkthrough moves
 * between roles. Everything
 * happens in one browser, so each role sees the others' changes.
 */
export async function switchTo(page: Page, name: string, landing: RegExp) {
  await page.getByRole('button', { name: 'Switch portal' }).click()
  await page.getByRole('menuitem', { name: new RegExp(`^${name}`) }).click()
  await expect(page.getByText(`Signed in as ${name} for the demo.`)).toBeVisible()
  await expect(page).toHaveURL(landing)
}
