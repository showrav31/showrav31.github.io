import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { prefersReduced, REDUCED } from './media'

let lenis: Lenis | null = null
let locks = 0

const tick = (time: number) => lenis?.raf(time * 1000)

function start() {
  if (lenis || prefersReduced()) return
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  if (locks) lenis.stop()
}

function stop() {
  gsap.ticker.remove(tick)
  lenis?.destroy()
  lenis = null
}

export function initLenis() {
  start()
  const mq = window.matchMedia(REDUCED)
  const onChange = () => (mq.matches ? stop() : start())
  mq.addEventListener('change', onChange)
  return () => {
    mq.removeEventListener('change', onChange)
    stop()
  }
}

/** Scroll velocity in px per frame. Zero when smooth scrolling is off. */
export const scrollVelocity = () => lenis?.velocity ?? 0

export function scrollToTarget(target: string | number) {
  const el = typeof target === 'string' ? document.getElementById(target) : null
  if (typeof target === 'string' && !el) return
  if (lenis)
    lenis.scrollTo(el ?? (target as number), {
      duration: 1.4,
      force: true,
      onComplete: () => {
        // Sections above can change height as they load on the way. Aim again if that happened.
        const off = el?.getBoundingClientRect().top ?? 0
        const room = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
        if (off < -8 || (off > 8 && room > 8)) lenis?.scrollTo(el!, { duration: 0.6, force: true })
      },
    })
  else if (el) el.scrollIntoView()
  else window.scrollTo(0, target as number)
}

/** Overlays hold the page still. Calls nest, so two overlays can share the lock. */
export function lockScroll() {
  locks += 1
  lenis?.stop()
  document.documentElement.classList.add('is-locked')
  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks) return
    lenis?.start()
    document.documentElement.classList.remove('is-locked')
  }
}
