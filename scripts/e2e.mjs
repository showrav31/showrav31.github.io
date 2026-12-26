// Behaviour checks against a running preview. Usage: node scripts/e2e.mjs [group]. Needs Playwright.
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const { chromium } = createRequire(import.meta.url)('playwright')
const URL_ = process.env.QA_URL ?? 'http://localhost:4173/'
const only = process.argv[2]
const browser = await chromium.launch()
let failed = 0

async function open(hash = '', options = {}) {
  const { init, api = 403, ...rest } = options
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
    ...rest,
  })
  context.setDefaultTimeout(10_000)
  const page = await context.newPage()
  page.problems = []
  page.on('pageerror', (e) => page.problems.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/403/.test(m.text())) page.problems.push(m.text())
  })
  await page.route('https://api.github.com/**', (r) => r.fulfill({ status: api, json: [] }))
  await page.addInitScript(() => sessionStorage.setItem('intro', '1'))
  if (init) await page.addInitScript(init)
  await page.goto(URL_ + hash)
  await page.waitForFunction(() => window.__ready)
  await page.waitForTimeout(300)
  return page
}
const inside = (page, selector) =>
  page.evaluate((s) => Boolean(document.activeElement?.closest(s)), selector)

const groups = {
  async cases() {
    const page = await open('#case-jobbridge')
    await page.locator('#case-title', { hasText: 'JobBridge Alberta' }).waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.case').waitFor({ state: 'detached' })
    assert.equal(new URL(page.url()).hash, '')

    await page.locator('#open-fraud').focus()
    await page.keyboard.press('Enter')
    await page.locator('#case-title', { hasText: 'Fraud' }).waitFor()
    assert.equal(new URL(page.url()).hash, '#case-fraud')
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab')
      assert.ok(await inside(page, '.case'), 'focus stays in the case study')
    }
    const flagged = () => page.locator('.fraud-flagged h4 b').innerText().then(Number)
    await page.getByRole('button', { name: 'Pause stream' }).click()
    const slider = page.locator('#sensitivity')
    await slider.press('Home')
    const low = await flagged()
    await slider.press('End')
    assert.ok((await flagged()) > low, 'more sensitivity flags more')
    await page.goBack()
    await page.locator('.case').waitFor({ state: 'detached' })
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      'open-fraud',
      'focus returns',
    )

    await page.locator('#open-jobbridge').click()
    await page.locator('.matcher').waitFor()
    const before = await page.locator('.matcher-score b').innerText()
    await page.getByRole('radio', { name: /ML Engineer/ }).check({ force: true })
    assert.notEqual(await page.locator('.matcher-score b').innerText(), before)
    await page.locator('.case-next').click()
    await page.locator('#case-title', { hasText: 'Fraud' }).waitFor()
    await page.getByRole('button', { name: 'Close case study' }).click()
    await page.locator('.case').waitFor({ state: 'detached' })
    return page
  },

  async terminal() {
    const page = await open()
    const type = async (text) => {
      await page.locator('#term-input').fill(text)
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
    }
    const log = () => page.locator('[role="log"]').innerText()
    await page.keyboard.press('~')
    await page.locator('#term-input').waitFor()
    await page.waitForTimeout(700)
    assert.match(await log(), /type 'help' to begin/)
    await type('help')
    assert.match(await log(), /sudo hire-deb/)
    await type('whoami')
    assert.match(await log(), /Edmonton, Alberta/)
    await type('experience')
    assert.match(await log(), /Aug 2026 – Nov 2026/)
    await type('skills')
    assert.match(await log(), /PyTorch/)
    await type('sudo hire-deb')
    assert.match(await log(), /Permission granted/)
    await type('theme dark')
    await page.waitForTimeout(1000)
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark')
    await page.locator('#term-input').fill('exp')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator('#term-input').inputValue(), 'experience')
    await page.locator('#term-input').fill('')
    await page.keyboard.press('ArrowUp')
    assert.equal(await page.locator('#term-input').inputValue(), 'theme dark')
    await type('clear')
    assert.equal((await log()).trim(), '')
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab')
      assert.ok(await inside(page, '.term'), 'focus stays in the terminal')
    }
    await page.locator('#term-input').focus()
    await type('open jobbridge')
    await page.locator('#case-title', { hasText: 'JobBridge' }).waitFor()
    assert.equal(await page.locator('.term').count(), 0)
    await page.keyboard.press('Escape')
    await page.locator('.case').waitFor({ state: 'detached' })

    const icon = page.getByRole('button', { name: 'Open the terminal' })
    await icon.click()
    await page.locator('#term-input').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.term').waitFor({ state: 'detached' })
    assert.equal(
      await page.evaluate(() => document.activeElement.getAttribute('aria-label')),
      'Open the terminal',
    )
    await page.keyboard.press('`')
    await type('game')
    await page.locator('.game-cover').waitFor({ state: 'detached' })
    await page.reload()
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      'dark',
      'theme is kept',
    )
    return page
  },

  async game() {
    const page = await open('#contact')
    await page.getByRole('button', { name: 'Start the round' }).focus()
    await page.keyboard.press('Enter')
    const car = page.locator('.car').first()
    await car.focus()
    await page.keyboard.press('Enter')
    assert.ok(await inside(page, '.bay'), 'choosing a car moves to a free charger')
    await page.keyboard.press('Enter')
    await page.locator('.bay.is-busy').first().waitFor()
    await page.locator('.switch').click()
    await page.waitForTimeout(15_000)
    const score = Number(await page.locator('.game-stats b').nth(1).innerText())
    assert.ok(score > 0, `smart mode scores, got ${score}`)
    return page
  },

  async page() {
    const page = await open()
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link')
    const names = []
    for (let i = 0; i < 9; i++) {
      await page.keyboard.press('Tab')
      names.push(
        await page.evaluate(
          () => document.activeElement.innerText || document.activeElement.ariaLabel,
        ),
      )
    }
    assert.ok(
      names.includes('Work') && names.includes('Contact') && names.includes('Hire me'),
      names.join(),
    )
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.locator('h1').getAttribute('aria-label'), 'Showrav Deb Chowdhury')

    const title = await page.title()
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(await page.title(), 'Come back soon')
    await page.evaluate(() => {
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(await page.title(), title)

    for (const k of 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(
      ' ',
    ))
      await page.keyboard.press(k)
    await page.getByText('You know the code').waitFor()
    await page.waitForTimeout(1700) // the page scrolls back to the top

    await page.locator('.contact-email button').click()
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      'showravdeb31@gmail.com',
    )
    await page.locator('#github').scrollIntoViewIfNeeded()
    await page.locator('.gh-fallback').waitFor()

    await page.locator('#toolkit').scrollIntoViewIfNeeded()
    await page.locator('.orbit-pill', { hasText: /^ChromaDB$/ }).focus()
    await page.waitForTimeout(700)
    await page.keyboard.press('Enter')
    await page.locator('.orbit-pop', { hasText: 'JobBridge Alberta' }).waitFor()
    await page.locator('.orbit-pop .inline-link').click()
    await page.locator('#case-title', { hasText: 'JobBridge' }).waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.case').waitFor({ state: 'detached' })

    const html = await page.content()
    assert.doesNotMatch(html, /780[^0-9]{0,3}298|\+1[ (]?780/, 'no phone number')
    for (const word of ['British Columbia', 'Saskatchewan', 'Manitoba'])
      assert.ok(!html.includes(word), `no ${word}`)
    const res = await page.request.get(URL_ + '404.html')
    assert.match(await res.text(), /took a wrong turn/)
    return page
  },

  async reduced() {
    const page = await open('', {
      reducedMotion: 'reduce',
      init: () => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }),
    })
    await page.waitForTimeout(3000)
    assert.equal(await page.locator('canvas:not(.release-confetti)').count(), 0, 'no particles')
    assert.equal(await page.locator('.work-track').count(), 0, 'no pinning')
    assert.equal(await page.locator('.cursor').count(), 0)
    assert.equal(
      await page.evaluate(() => document.documentElement.classList.contains('lenis')),
      false,
    )
    const faint = await page.evaluate(() =>
      [...document.querySelectorAll('main h2, main h3, main p, main li, main dd')]
        .filter((e) => !e.closest('[aria-hidden="true"], .device, .sr-only'))
        .filter((e) => {
          for (let n = e; n; n = n.parentElement)
            if (Number(getComputedStyle(n).opacity) < 0.7) return true
          return false
        })
        .map((e) => e.textContent.slice(0, 40)),
    )
    assert.deepEqual(faint, [], 'all content is visible without scrolling')
    return page
  },

  async particles() {
    const page = await open('', {
      init: () => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }),
    })
    await page.locator('.hero-canvas canvas').waitFor()
    const height = await page.locator('.hero').evaluate((e) => e.offsetHeight)
    assert.equal(height, 2250, 'hero is held for 150vh')
    await page.evaluate(() => window.scrollTo({ top: 1350, behavior: 'instant' }))
    await page.getByText('Systems design').last().waitFor()
    await page.locator('.hero-caption', { hasText: 'Systems design' }).waitFor()
    return page
  },

  async mobile() {
    const page = await open('', {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    await page.getByRole('button', { name: 'Open menu' }).tap()
    await page.locator('.menu-links a', { hasText: 'Journey' }).waitFor()
    await page.waitForTimeout(900)
    await page.locator('.menu-links a', { hasText: 'Journey' }).tap()
    await page.waitForTimeout(2600)
    assert.equal(await page.locator('.menu').count(), 0)
    const top = await page.locator('#journey').evaluate((e) => e.getBoundingClientRect().top)
    assert.ok(Math.abs(top) < 120, `menu link lands on the section, top is ${top}`)
    return page
  },
}

await Promise.all(
  Object.entries(groups)
    .filter(([name]) => !only || only === name)
    .map(async ([name, test]) => {
      try {
        const page = await test()
        assert.deepEqual(page.problems, [], 'no console errors')
        console.log(`ok    ${name}`)
      } catch (e) {
        failed++
        console.log(`FAIL  ${name}\n${e.stack.split('\n').slice(0, 7).join('\n')}`)
      }
    }),
)
await browser.close()
process.exit(failed ? 1 : 0)
