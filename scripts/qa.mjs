// Visual and layout checks against a running preview (npm run build && npm run preview).
// Usage: node scripts/qa.mjs [width,width] [light|dark|both] [--shots]. Needs Playwright.
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'

const { chromium } = createRequire(import.meta.url)('playwright')
const URL_ = process.env.QA_URL ?? 'http://localhost:4173/'
const [widths = '360,390,768,1024,1440,1920', theme = 'both'] = process.argv
  .slice(2)
  .filter((a) => !a.startsWith('--'))
const shots = process.argv.includes('--shots')
const heights = { 360: 740, 390: 844, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 }
const themes = theme === 'both' ? ['light', 'dark'] : [theme]
const repos = ['sample-one', 'sample-two', 'sample-three'].map((name, i) => ({
  name,
  description: i ? 'Test data for the layout check.' : null,
  language: ['Python', 'TypeScript', null][i],
  stargazers_count: i,
  pushed_at: new Date(Date.now() - i * 9e7).toISOString(),
  html_url: 'https://github.com/showrav31',
  fork: false,
}))

await mkdir('.qa', { recursive: true })
const browser = await chromium.launch()
let failed = 0

async function check(width, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: heights[width] ?? 900 },
    colorScheme,
    hasTouch: width < 1000,
    isMobile: width < 1000,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  page.on('pageerror', (e) => problems.push(`error: ${e.message}`))
  await page.route('https://api.github.com/**', (r) => r.fulfill({ json: repos }))
  await page.goto(URL_)
  await page.waitForTimeout(2300)
  const height = heights[width] ?? 900
  const total = () => page.evaluate(() => document.documentElement.scrollHeight)
  let n = 0
  for (let y = 0; y < (await total()); y += Math.round(height * 0.85)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(shots ? 1300 : 350)
    if (shots)
      await page.screenshot({
        path: `.qa/${width}-${colorScheme}-${String(n++).padStart(2, '0')}.png`,
      })
  }
  const overflow = await page.evaluate(() => {
    const w = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth <= w) return null
    return [...document.querySelectorAll('body *')]
      .filter((e) => e.getBoundingClientRect().right > w + 1)
      .slice(0, 4)
      .map((e) => e.className || e.tagName)
  })
  if (overflow) problems.push(`sideways scroll: ${overflow.join(' | ')}`)
  const hidden = await page.evaluate(
    () => document.querySelectorAll('[data-reveal]:not([data-in])').length,
  )
  if (hidden) problems.push(`${hidden} elements never revealed`)
  failed += problems.length
  console.log(`${width} ${colorScheme}: ${problems.length ? problems.join('\n   ') : 'ok'}`)
  await context.close()
}

const jobs = widths.split(',').flatMap((w) => themes.map((t) => [Number(w), t]))
while (jobs.length) await Promise.all(jobs.splice(0, 4).map((j) => check(...j)))
await browser.close()
process.exit(failed ? 1 : 0)
