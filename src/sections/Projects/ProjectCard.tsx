import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, ShieldAlert } from 'lucide-react'
import { StatusPill } from '../../components/StatusPill'
import { gsap } from '../../lib/gsap'
import { useActive } from '../../lib/useInView'
import type { Project } from '../../types'
import { openCase } from './useCaseRoute'

const MAX_TILT = 6

function useTilt() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches)
      return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' })
    gsap.set(el, { transformPerspective: 1100 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      ry((x - 0.5) * 2 * MAX_TILT)
      rx((0.5 - y) * 2 * MAX_TILT)
      el.style.setProperty('--gx', `${x * 100}%`)
      el.style.setProperty('--gy', `${y * 100}%`)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [])
  return ref
}

function MatchPreview({ active }: { active: boolean }) {
  const left = [22, 50, 78]
  const right = [14, 38, 62, 86]
  const pairs = [
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 3],
    [2, 1],
  ]
  return (
    <svg viewBox="0 0 320 100" className={`preview-match ${active ? 'is-running' : ''}`}>
      {pairs.map(([a, b], i) => (
        <path
          key={i}
          d={`M58 ${left[a]}C130 ${left[a]} 190 ${right[b]} 262 ${right[b]}`}
          pathLength={1}
          style={{ animationDelay: `${i * 0.5}s` }}
        />
      ))}
      {left.map((y) => (
        <circle key={y} cx="50" cy={y} r="7" />
      ))}
      {right.map((y) => (
        <rect key={y} x="264" y={y - 6} width="26" height="12" rx="4" />
      ))}
    </svg>
  )
}

function FraudPreview({ active }: { active: boolean }) {
  const [rows, setRows] = useState([0.18, 0.86, 0.32, 0.11].map((risk, id) => ({ id, risk })))
  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(
      () =>
        setRows((r) => [
          {
            id: r[0].id + 100,
            risk: Math.random() < 0.28 ? 0.78 + Math.random() * 0.2 : 0.06 + Math.random() * 0.4,
          },
          ...r.slice(0, 3),
        ]),
      1300,
    )
    return () => window.clearInterval(timer)
  }, [active])
  return (
    <div className="preview-fraud">
      {rows.map((row) => (
        <motion.div
          key={row.id}
          layout
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={row.risk > 0.7 ? 'is-flagged' : ''}
        >
          <i />
          <span>
            <b style={{ transform: `scaleX(${row.risk})` }} />
          </span>
          <em>{row.risk > 0.7 && <ShieldAlert size={14} />}</em>
        </motion.div>
      ))}
    </div>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const tilt = useTilt()
  const active = useActive(tilt)
  return (
    <article className={`project project-${project.id}`} data-reveal>
      <div ref={tilt} className="project-tilt" data-cursor="View">
        <motion.div layoutId={`case-${project.id}`} className="project-surface" />
        <div className="project-body">
          <div className="project-preview" aria-hidden="true">
            {project.id === 'jobbridge' ? (
              <MatchPreview active={active} />
            ) : (
              <FraudPreview active={active} />
            )}
          </div>
          <div className="project-meta">
            <StatusPill live={project.status === 'In progress'} label={project.status} />
            <span className="project-label">{project.label}</span>
          </div>
          <h3>
            {/* The button's hit area covers the whole card. */}
            <button type="button" id={`open-${project.id}`} onClick={() => openCase(project.id)}>
              {project.title}
              <ArrowUpRight size={26} aria-hidden="true" />
              <span className="sr-only">: open the case study</span>
            </button>
          </h3>
          <p>{project.overview}</p>
          <ul className="tags" aria-label="Stack">
            {project.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <span className="project-glare" aria-hidden="true" />
      </div>
    </article>
  )
}
