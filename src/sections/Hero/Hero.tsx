import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { MagneticLink } from '../../components/MagneticButton'
import { goTo } from '../../components/Nav'
import { profile } from '../../data/profile'
import { ScrollTrigger } from '../../lib/gsap'
import { useReducedMotion } from '../../lib/media'
import { useEdmontonTime } from '../../lib/time'
import { usePageVisible } from '../../lib/useInView'
import { StaticFallback } from './StaticFallback'

const ParticleMorph = lazy(() => import('./ParticleMorph'))

const captions = ['', 'AI automation', 'Energy analytics', 'Systems design']

/** Keeps a WebGL failure inside the hero. The dotted monogram stays in its place. */
class Boundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function canRunParticles() {
  // iOS always reports a low core count for privacy, so the number says nothing there.
  const ios = CSS.supports('-webkit-touch-callout', 'none')
  if (!ios && (navigator.hardwareConcurrency ?? 8) <= 4) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    const ok = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}

function RoleSwap() {
  const reduced = useReducedMotion()
  const visible = usePageVisible()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced || !visible) return
    const id = window.setInterval(() => setI((n) => (n + 1) % profile.roleWords.length), 2400)
    return () => window.clearInterval(id)
  }, [reduced, visible])
  return (
    <p className="hero-roles">
      <span className="sr-only">Building in {profile.roleWords.join(', ')}.</span>
      <span aria-hidden="true">Building in </span>
      <span className="hero-slot" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span
            key={i}
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '-110%' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {profile.roleWords[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  )
}

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const reduced = useReducedMotion()
  const visible = usePageVisible()
  const time = useEdmontonTime()
  const [particles, setParticles] = useState(false)
  const [ready, setReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [step, setStep] = useState(0)

  // Three.js loads after the first paint, once the main thread is free.
  useEffect(() => {
    if (reduced) {
      setParticles(false)
      setReady(false)
      return
    }
    const load = () => canRunParticles() && setParticles(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 2500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(load, 600)
    return () => clearTimeout(id)
  }, [reduced])

  useEffect(() => {
    if (reduced || !section.current) return
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress
        setStep(Math.min(3, Math.round(self.progress * 3)))
      },
    })
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(section.current)
    return () => {
      st.kill()
      io.disconnect()
      setStep(0)
      progress.current = 0
    }
  }, [reduced])

  // The hero grows taller once particles run, so every scroll position has to be measured again.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [particles])

  return (
    <section
      ref={section}
      id="top"
      className={`hero ${particles ? 'has-particles' : ''}`}
      aria-labelledby="hero-title"
    >
      <div className="hero-sticky">
        <div
          className="hero-stage"
          ref={stage}
          data-cursor={ready ? 'Drag' : undefined}
          aria-hidden="true"
        >
          <StaticFallback hidden={ready} />
          {particles && (
            <Boundary
              onError={() => {
                setReady(false)
                setParticles(false)
              }}
            >
              <Suspense fallback={null}>
                <ParticleMorph
                  progress={progress}
                  dragTarget={stage}
                  running={onScreen && visible}
                  onReady={() => setReady(true)}
                  onLost={() => {
                    setReady(false)
                    setParticles(false)
                  }}
                />
              </Suspense>
            </Boundary>
          )}
          <AnimatePresence mode="wait">
            {ready && step > 0 && (
              <motion.p
                key={step}
                className="hero-caption"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
              >
                {captions[step]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="hero-copy wrap">
          <p className="mono hero-eyebrow">
            <i className="pulse" aria-hidden="true" />
            Edmonton, AB — Available Jan 2027
          </p>
          <h1 id="hero-title" aria-label={profile.name}>
            <span className="hero-line">
              <span>Showrav Deb</span>
            </span>{' '}
            <span className="hero-line">
              <em>Chowdhury</em>
            </span>
          </h1>
          <RoleSwap />
          <p className="hero-title-line">{profile.title}</p>
          <div className="hero-cta">
            <MagneticLink href="#work" onClick={(e) => goTo(e, 'work')}>
              See my work
            </MagneticLink>
            <MagneticLink variant="outline" href="#contact" onClick={(e) => goTo(e, 'contact')}>
              Get in touch
            </MagneticLink>
          </div>
        </div>

        <div className="hero-foot wrap mono" aria-hidden="true">
          <span className="hero-scroll">
            <i />
            Scroll to explore
            <ArrowDown size={14} />
          </span>
          <span className="tabular">{time && `Edmonton ${time}`}</span>
        </div>
      </div>
    </section>
  )
}
