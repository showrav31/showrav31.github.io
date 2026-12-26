// Writes the server-rendered page into dist/index.html, so text shows before any JavaScript runs.
import { readFile, rm, writeFile, access } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render } = await import(pathToFileURL(resolve('.ssr/entry-server.js')))
const fonts = ['playfair-display-latin-700-normal', 'manrope-latin-400-normal'].map(
  (name) => `assets/fonts/${name}.woff2`,
)
await Promise.all(fonts.map((f) => access(resolve('dist', f))))

let html = await readFile('dist/index.html', 'utf8')
for (const marker of ['<!--app-->', '<!--preload-->'])
  if (!html.includes(marker)) throw new Error(`Missing ${marker} in dist/index.html`)
html = html
  .replace('<!--app-->', () => render())
  .replace(
    '<!--preload-->',
    fonts
      .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
      .join('\n    '),
  )
await writeFile('dist/index.html', html)
await rm('.ssr', { recursive: true, force: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(1)} KB)`)
