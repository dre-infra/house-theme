import { keyboard } from './keys.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, expect } from '@playwright/test'

const root = process.argv[2]
const [themes, tokens] = JSON.parse(await readFile(root + '/contract.json'))
const server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ baseURL: server.resolvedUrls.local[0] })
  const page = await context.newPage()
  const flask = await context.newPage()
  const errors = []
  context.on('weberror', (event) => errors.push(event.error().message))
  await page.goto('/')
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeVisible()
  await keyboard(page)
  const values = (tab) =>
    tab.evaluate((names) => {
      const styles = getComputedStyle(document.documentElement)
      return names.map((name) => styles.getPropertyValue(name).trim())
    }, tokens)
  for (const theme of themes) {
    for (const scheme of ['light', 'dark']) {
      await flask.goto('/' + theme + '-' + scheme + '.html')
      await page.evaluate(
        ([houseTheme, scheme]) =>
          Object.assign(document.documentElement.dataset, { houseTheme, scheme }),
        [theme, scheme],
      )
      const expected = await values(flask)
      assert(expected.every(Boolean))
      assert.deepEqual(await values(page), expected)
    }
  }
  for (const tab of [page, flask]) {
    const loaded = await tab.evaluate(async () =>
      Promise.all(
        ['Inter', 'Outfit'].map(
          async (family) => (await document.fonts.load('16px ' + family)).length,
        ),
      ),
    )
    assert(
      loaded.every((count) => count > 0),
      'Both local font faces must load',
    )
  }
  assert.deepEqual(errors, [])
  console.log(themes.length, 'themes × 2 schemes matched')
} finally {
  await browser.close()
  await server.close()
}
