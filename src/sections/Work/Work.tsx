import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SplitBand } from '../../components/SplitBand'
import { roles } from '../../data/profile'
import { ScrollTrigger } from '../../lib/gsap'
import { scrollToTarget } from '../../lib/lenis'
import { useMedia, useReducedMotion } from '../../lib/media'
import { useInView } from '../../lib/useInView'
import type { RoleId } from '../../types'
import { RoleDetails, RoleHead } from './RoleCard'

const panels = {
  mitacs: lazy(() => import('./panels/MitacsConsole')),
  intellyon: lazy(() => import('./panels/IntellyonBlueprint')),
  appifylab: lazy(() => import('./panels/AppifyPipeline')),
}

function Panel({ id }: { id: RoleId }) {
  const ref = useRef<HTMLDivElement>(null)
  // Panel code loads shortly before it is needed.
  const near = useInView(ref, '800px 0px', true)
  const View = panels[id]
  return (
    <div ref={ref} className="panel-slot">
      {near && (
        <Suspense fallback={<div className="panel-loading" />}>
          <View />
        </Suspense>
      )}
    </div>
  )
}

/** Sand and forest halves close over the panel, the role changes behind them, and they part. */
function WipePanel({ active }: { active: number }) {
  const [shown, setShown] = useState(active)
  const [wipe, setWipe] = useState(0)
  const timers = useRef<number[]>([])
  const latest = useRef(active)
  latest.current = active

  useEffect(() => {
    if (active === shown || wipe) return
    setWipe((n) => n + 1)
    const swap = window.setTimeout(() => setShown(latest.current), 420)
    const end = window.setTimeout(() => setWipe(0), 980)
    timers.current = [swap, end]
    // `wipe` guards re-entry; a role that changes mid-wipe is picked up when it ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, wipe])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return (
    <div className="stage-panel">
      <Panel key={roles[shown].id} id={roles[shown].id} />
      {wipe > 0 && (
        <div className="wipe" aria-hidden="true">
          <i className="wipe-sand" />
          <i className="wipe-forest" />
        </div>
      )}
    </div>
  )
}

function Pinned() {
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`
        setActive(Math.min(roles.length - 1, Math.floor(self.progress * roles.length)))
      },
    })
    ScrollTrigger.refresh()
    return () => st.kill()
  }, [])

  const jump = (i: number) => {
    const el = track.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const range = el.offsetHeight - window.innerHeight
    scrollToTarget(top + (range * (i + 0.5)) / roles.length)
  }

  return (
    <div ref={track} className="work-track">
      <div className="work-sticky wrap">
        <div className="work-list">
          <span className="work-rail" aria-hidden="true">
            <span ref={bar} />
          </span>
          {roles.map((role, i) => (
            <article
              key={role.id}
              id={`role-${role.id}`}
              className={`role ${i === active ? 'is-active' : ''}`}
            >
              <button
                type="button"
                className="role-toggle"
                aria-expanded={i === active}
                onClick={() => jump(i)}
              >
                <RoleHead role={role} />
              </button>
              <AnimatePresence initial={false}>
                {i === active && (
                  <motion.div
                    className="overflow-hidden"
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <RoleDetails role={role} stagger />
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          ))}
        </div>
        <WipePanel active={active} />
      </div>
    </div>
  )
}

function Stacked() {
  return (
    <div className="work-stack wrap">
      {roles.map((role) => (
        <article key={role.id} id={`role-${role.id}`} className="role-card">
          <div data-reveal>
            <RoleHead role={role} as="h3" />
            <RoleDetails role={role} />
          </div>
          <Panel id={role.id} />
        </article>
      ))}
    </div>
  )
}

export function Work() {
  const roomy = useMedia('(min-width: 1080px) and (min-height: 700px)')
  const reduced = useReducedMotion()
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <SplitBand
        id="work-title"
        title="Live *systems*"
        text="Three roles, shown as the systems behind them. Each panel is a working illustration built for this page."
      />
      {roomy && !reduced ? <Pinned /> : <Stacked />}
    </section>
  )
}
