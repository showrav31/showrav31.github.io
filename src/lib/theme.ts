import { flushSync } from 'react-dom'
import { prefersReduced } from './media'
import { getState, setState, type Theme } from './store'

const KEY = 'theme'

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#071d25' : '#f5efea')
  setState({ theme })
}

/** Reads the theme the inline script in index.html already applied, then follows the system. */
export function initTheme() {
  apply(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const follow = () => {
    if (!stored()) apply(mq.matches ? 'dark' : 'light')
  }
  mq.addEventListener('change', follow)
  return () => mq.removeEventListener('change', follow)
}

export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  if (theme === getState().theme) return
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
  const root = document.documentElement
  if (!document.startViewTransition || prefersReduced()) {
    root.classList.add('theme-fade')
    apply(theme)
    window.setTimeout(() => root.classList.remove('theme-fade'), 500)
    return
  }
  const x = origin?.x ?? window.innerWidth / 2
  const y = origin?.y ?? 40
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = document.startViewTransition(() => flushSync(() => apply(theme)))
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 750,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => {
      /* the browser skipped the animation; the theme is already applied */
    })
}

export const toggleTheme = (origin?: { x: number; y: number }) =>
  setTheme(getState().theme === 'dark' ? 'light' : 'dark', origin)
