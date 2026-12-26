import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { Preloader } from './components/Preloader'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Grain } from './components/Grain'
import { Toast } from './components/Toast'
import { Hero } from './sections/Hero/Hero'
import { About } from './sections/About'
import { Work } from './sections/Work/Work'
import { Projects } from './sections/Projects/Projects'
import { GitHubLive } from './sections/GitHubLive'
import { Toolkit } from './sections/Toolkit'
import { Journey } from './sections/Journey'
import { Contact } from './sections/Contact/Contact'
import { Footer } from './sections/Footer'
import { initDelights } from './lib/delights'
import { ScrollTrigger } from './lib/gsap'
import { initLenis } from './lib/lenis'
import { initReveals } from './lib/reveal'
import { useStore } from './lib/store'
import { initTheme } from './lib/theme'

const Terminal = lazy(() => import('./components/Terminal/Terminal'))

export default function App() {
  const terminalOpen = useStore((s) => s.terminalOpen)

  useEffect(() => {
    window.__ready = true
    const stops = [initTheme(), initLenis(), initReveals(), initDelights()]
    // Section heights settle once the web fonts are in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => stops.forEach((stop) => stop())
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Preloader />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Work />
        <Projects />
        <GitHubLive />
        <Toolkit />
        <Journey />
        <Contact />
      </main>
      <Footer />
      {terminalOpen && (
        <Suspense fallback={null}>
          <Terminal />
        </Suspense>
      )}
      <Toast />
      <Grain />
      <Cursor />
    </MotionConfig>
  )
}
