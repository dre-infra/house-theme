import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch()
try {
  for (const width of [1440, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const errors = []
    page.setDefaultTimeout(10000)
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(server.resolvedUrls.local[0] + 'gallery/')
    await expect(page.getByRole('heading', { name: 'Cloud Club' })).toBeVisible()
    await page.getByRole('link', { name: 'Week' }).press('Enter')
    await expect(page).toHaveURL(/#week$/)
    const root = page.locator('html')
    const palette = page.locator('[name=palette]')
    for (const key of await palette.locator('option').evaluateAll(items => items.map(i => i.value))) {
      await palette.selectOption(key)
      await expect(root).toHaveAttribute('data-house-theme', key === 'auto' ? 'spring' : key)
    }
    for (const mode of ['dark', 'light', 'system']) {
      await page.locator('[name=scheme]').selectOption(mode)
      await expect(root).toHaveAttribute('data-scheme', mode === 'dark' ? 'dark' : 'light')
    }
    const effects = page.locator('[name=effects]')
    for (const level of ['minimal', 'subtle', 'full']) {
      await effects.selectOption(level)
      await expect(page.locator('.particle-overlay')).toHaveCount(level === 'full' ? 1 : 0)
      await page.getByRole('button', { name: /Spot a cloud/ }).click()
      await expect(page.locator('.particle-burst')).toHaveCount({ minimal: 0, subtle: 1, full: 9 }[level])
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(effects).toBeDisabled()
    await expect(page.locator('.cloud')).toHaveCSS('animation-name', 'none')
    await page.getByRole('button', { name: /Spot a cloud/ }).press('Enter')
    await expect(page.getByText('Spot a cloud · 4')).toBeVisible()
    await expect(page.locator('.particle-overlay, .particle-burst')).toHaveCount(0)
    await expect(page.locator('.recharts-area-curve')).toBeVisible()
    await page.getByRole('tab', { name: 'Clouds' }).press('ArrowRight')
    await expect(page.locator('.recharts-bar-rectangle').first()).toBeVisible()
    const edit = page.getByRole('button', { name: 'Edit badge' })
    await edit.press('Enter')
    await page.getByLabel('Call sign').fill('Nimbus')
    await page.keyboard.press('Escape')
    await expect(edit).toBeFocused()
    await expect(page.getByText('Nimbus')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
