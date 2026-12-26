import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, X } from 'lucide-react'
import { StatusPill } from '../../components/StatusPill'
import { projects } from '../../data/profile'
import { useFocusTrap } from '../../lib/focusTrap'
import { lockScroll } from '../../lib/lenis'
import type { Project } from '../../types'
import { FraudMonitor } from './demos/FraudMonitor'
import { Matcher } from './demos/Matcher'
import { SystemDiagram } from './diagrams/SystemDiagram'
import { closeCase, openCase } from './useCaseRoute'

const ease = [0.16, 1, 0.3, 1] as const

export default function CaseStudy({ project }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useFocusTrap(root, true)
  const next = projects[(projects.indexOf(project) + 1) % projects.length]

  useEffect(() => {
    const unlock = lockScroll()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCase()
    document.addEventListener('keydown', onKey)
    return () => {
      unlock()
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [project.id])

  const glance = [
    ['Problem', project.glance.problem],
    ['Approach', project.glance.approach],
    ['My role', project.glance.role],
    ['Status', project.glance.status],
  ]

  return (
    <div ref={root} className="case" role="dialog" aria-modal="true" aria-labelledby="case-title">
      <motion.div
        layoutId={`case-${project.id}`}
        className="case-surface"
        transition={{ duration: 0.65, ease }}
      />
      <motion.div
        ref={scroller}
        className="case-scroll"
        data-lenis-prevent
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.28, duration: 0.45 } }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
      >
        <button
          type="button"
          className="icon-btn case-close"
          aria-label="Close case study"
          onClick={closeCase}
        >
          <X size={22} aria-hidden="true" />
        </button>
        <div key={project.id} className="wrap case-body">
          <header className="case-hero">
            <div className="project-meta">
              <StatusPill live={project.status === 'In progress'} label={project.status} />
              <span className="project-label">{project.label}</span>
            </div>
            <h2 id="case-title" ref={heading} tabIndex={-1}>
              {project.title}
            </h2>
            <p className="case-subtitle">{project.subtitle}</p>
            <p className="case-overview">{project.overview}</p>
            <ul className="tags" aria-label="Stack">
              {project.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </header>

          <section aria-labelledby="case-glance">
            <h3 id="case-glance" className="sr-only">
              Overview at a glance
            </h3>
            <dl className="glance">
              {glance.map(([k, v]) => (
                <div key={k}>
                  <dt className="mono">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="case-system">
            <h3 id="case-system">How it works</h3>
            <SystemDiagram stages={project.stages} />
          </section>

          <section aria-labelledby="case-demo">
            <h3 id="case-demo">{project.demoTitle}</h3>
            {project.id === 'jobbridge' ? <Matcher /> : <FraudMonitor />}
            <p className="device-caption">{project.demoCaption}</p>
          </section>

          <section aria-labelledby="case-built">
            <h3 id="case-built">What I built</h3>
            <ul className="bullets case-bullets">
              {project.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>

          <button type="button" className="case-next" onClick={() => openCase(next.id)}>
            <span className="mono">Next project</span>
            <span className="case-next-title">
              {next.title} <ArrowRight size={34} aria-hidden="true" />
            </span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
