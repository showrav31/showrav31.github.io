# showrav31.github.io

Portfolio of Showrav Deb Chowdhury: software, AI automation and data.
Live at https://showrav31.github.io/

Built with Vite, React, TypeScript, Tailwind CSS, GSAP, Motion, Lenis and Three.js (React Three Fiber).

## Run it

```bash
npm ci
npm run dev
```

`npm run build` type-checks, builds, and prerenders the page into `dist/index.html`.
Every push to `main` deploys through `.github/workflows/deploy.yml`.

## Where things are

- `src/data/profile.ts`: all text about roles, projects, skills, education and certifications
- `src/data/skillsMap.ts`: where each skill was used (shown in the Toolkit)
- `src/styles/tokens.css`: colors, type and motion, light and dark
- `src/sections/`: one file or folder per page section
- `scripts/make-assets.mjs`: regenerates the favicon, touch icon, share image and dotted monogram

## Checks

With `npm run build && npm run preview` running, and Playwright installed:

```bash
node scripts/qa.mjs    # six widths, light and dark: console errors, sideways scroll, reveals
node scripts/e2e.mjs   # case studies, terminal, game, keyboard use, reduced motion
```

All live panels, demos and the game use made-up data and say so on the page.
