import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { SplitText } from '../components/SplitText'
import { skillGroups } from '../data/profile'
import { skillsMap, type SkillUse } from '../data/skillsMap'
import { gsap } from '../lib/gsap'
import { scrollToTarget, scrollVelocity } from '../lib/lenis'
import { useMedia } from '../lib/media'
import { useActive } from '../lib/useInView'
import { openCase } from './Projects/useCaseRoute'

/** Alternates long and short names, so neighbours on a ring have room. */
function weave(list: string[]) {
  const sorted = [...list].sort((a, b) => b.length - a.length)
  const out: string[] = []
  while (sorted.length) {
    out.push(sorted.shift()!)
    if (sorted.length) out.push(sorted.pop()!)
  }
  return out
}

const pick = (...names: string[]) =>
  skillGroups.filter((g) => names.includes(g.name)).flatMap((g) => g.skills)

const rings = [
  {
    name: 'AI / ML & Data',
    skills: weave(pick('AI / ML & Data')),
    rx: 0.24,
    ry: 0.27,
    speed: 0.045,
  },
  {
    name: 'Engineering',
    skills: weave(pick('Languages', 'Frameworks & Platforms')),
    rx: 0.36,
    ry: 0.375,
    speed: -0.034,
  },
  {
    name: 'Tools & practices',
    skills: weave(pick('Core practices', 'Tools')),
    rx: 0.467,
    ry: 0.48,
    speed: 0.026,
  },
]
const allSkills = skillGroups.flatMap((g) => g.skills)

/** Angles at equal distances along an ellipse, so pills stay evenly spaced as they travel. */
function arcTable(rx: number, ry: number) {
  const steps = 360
  const lengths = [0]
  for (let i = 1; i <= steps; i++) {
    const a = ((i - 0.5) / steps) * Math.PI * 2
    lengths.push(lengths[i - 1] + Math.hypot(rx * Math.sin(a), ry * Math.cos(a)))
  }
  const total = lengths[steps]
  const table = new Float32Array(steps + 1)
  let k = 0
  for (let i = 0; i <= steps; i++) {
    const goal = (i / steps) * total
    while (k < steps && lengths[k + 1] < goal) k++
    const span = lengths[k + 1] - lengths[k] || 1
    table[i] = ((k + (goal - lengths[k]) / span) / steps) * Math.PI * 2
  }
  return (turn: number) => {
    const t = (((turn % 1) + 1) % 1) * steps
    const i = Math.floor(t)
    return table[i] + (table[Math.min(steps, i + 1)] - table[i]) * (t - i)
  }
}

function UseLinks({ uses, onDone }: { uses: SkillUse[]; onDone: () => void }) {
  if (!uses.length) return <p>General toolkit. Not tied to one project on this page.</p>
  return (
    <p>
      Used in:{' '}
      {uses.map((u, i) => (
        <span key={u.label}>
          {i > 0 && ', '}
          <button
            type="button"
            className="inline-link"
            onClick={() => {
              onDone()
              if (u.kind === 'project') openCase(u.id)
              else if (u.kind === 'role') {
                scrollToTarget('work')
                document.getElementById(`role-${u.id}`)?.querySelector('button')?.click()
                if (!document.querySelector('.work-track')) scrollToTarget(`role-${u.id}`)
              } else scrollToTarget('certifications')
            }}
          >
            {u.label}
          </button>
        </span>
      ))}
    </p>
  )
}

function Orbit() {
  const root = useRef<HTMLDivElement>(null)
  const active = useActive(root)
  const [selected, setSelected] = useState<string | null>(null)
  const [spot, setSpot] = useState({ x: 0, y: 0, up: false })
  const spin = useRef(0)
  const speed = useRef(1)
  const hover = useRef(false)
  const drag = useRef({ on: false, x: 0, v: 0, moved: 0 })
  const popover = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  const layout = useCallback(() => {
    const el = root.current
    if (!el) return () => {}
    const w = el.clientWidth
    const h = el.clientHeight
    const pills = rings.map((_, r) => [...el.querySelectorAll<HTMLElement>(`[data-ring="${r}"]`)])
    const angles = rings.map((r) => arcTable(r.rx * w, r.ry * h))
    return () =>
      rings.forEach((ring, r) =>
        pills[r].forEach((pill, i) => {
          const a = angles[r](i / pills[r].length + (spin.current * ring.speed) / 6)
          pill.style.transform = `translate(${w / 2 + Math.cos(a) * ring.rx * w}px, ${h / 2 + Math.sin(a) * ring.ry * h}px) translate(-50%, -50%)`
        }),
      )
  }, [])

  useEffect(() => {
    let draw = layout()
    draw()
    const ro = new ResizeObserver(() => {
      draw = layout()
      draw()
    })
    if (root.current) ro.observe(root.current)
    if (!active) return () => ro.disconnect()
    const tick = (_: number, ms: number) => {
      const dt = Math.min(ms, 50) / 1000
      const goal = hover.current || drag.current.on ? 0 : 1
      speed.current += (goal - speed.current) * Math.min(1, dt * 5)
      if (!drag.current.on) {
        spin.current += drag.current.v
        drag.current.v *= Math.exp(-3 * dt)
      }
      spin.current += speed.current * dt
      draw()
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
    }
  }, [active, layout])

  const close = useCallback((refocus = true) => {
    setSelected(null)
    hover.current = false
    if (refocus) opener.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!selected) return
    popover.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.orbit-pop, .orbit-pill'))
        close(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [selected, close])

  return (
    <div
      ref={root}
      className={`orbit ${selected ? 'has-pop' : ''}`}
      data-cursor="Drag"
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        drag.current = { on: true, x: e.clientX, v: 0, moved: 0 }
        const move = (ev: PointerEvent) => {
          const dx = (ev.clientX - drag.current.x) * 0.03
          drag.current.moved += Math.abs(ev.clientX - drag.current.x)
          drag.current.x = ev.clientX
          drag.current.v = dx
          spin.current += dx
        }
        const up = () => {
          drag.current.on = false
          window.removeEventListener('pointermove', move)
          window.removeEventListener('pointerup', up)
          window.removeEventListener('pointercancel', up)
        }
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
        window.addEventListener('pointercancel', up)
      }}
    >
      <svg className="orbit-rings" aria-hidden="true">
        {rings.map((r) => (
          <ellipse key={r.name} cx="50%" cy="50%" rx={`${r.rx * 100}%`} ry={`${r.ry * 100}%`} />
        ))}
      </svg>
      <div className="orbit-core" aria-hidden="true">
        {rings.map((r, i) => (
          <span key={r.name}>
            <i className={`ring-key ring-key-${i}`} />
            {r.name}
          </span>
        ))}
      </div>
      {rings.map((ring, r) => (
        <ul key={ring.name} aria-label={ring.name}>
          {ring.skills.map((s) => (
            <li key={s} data-ring={r} className="orbit-item">
              <button
                type="button"
                className={`orbit-pill orbit-pill-${r} ${s === selected ? 'is-on' : ''}`}
                aria-haspopup="dialog"
                onPointerEnter={() => (hover.current = true)}
                onPointerLeave={() => (hover.current = Boolean(selected))}
                onFocus={() => (hover.current = true)}
                onBlur={() => (hover.current = Boolean(selected))}
                onClick={(e) => {
                  if (drag.current.moved > 6) return
                  const box = root.current!.getBoundingClientRect()
                  const pill = e.currentTarget.getBoundingClientRect()
                  const x = pill.left + pill.width / 2 - box.left
                  setSpot({
                    x: Math.max(150, Math.min(box.width - 150, x)),
                    y:
                      pill.top -
                      box.top +
                      (pill.top - box.top > box.height / 2 ? -10 : pill.height + 10),
                    up: pill.top - box.top > box.height / 2,
                  })
                  opener.current = e.currentTarget
                  hover.current = true
                  setSelected(s)
                }}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      ))}
      {selected && (
        <div
          ref={popover}
          tabIndex={-1}
          role="dialog"
          aria-label={selected}
          className={`orbit-pop ${spot.up ? 'is-up' : ''}`}
          style={{ left: spot.x, top: spot.y }}
        >
          <button
            type="button"
            className="orbit-pop-close"
            aria-label="Close"
            onClick={() => close()}
          >
            <X size={14} aria-hidden="true" />
          </button>
          <b>{selected}</b>
          <UseLinks uses={skillsMap[selected] ?? []} onDone={() => close(false)} />
        </div>
      )}
    </div>
  )
}

function Chips() {
  return (
    <div className="chip-groups">
      {skillGroups.map((g) => (
        <div key={g.name}>
          <h3 data-reveal>{g.name}</h3>
          <ul className="tags tags-lg" aria-label={g.name}>
            {g.skills.map((s, i) => (
              <li key={s} data-reveal style={{ '--i': i * 0.6 } as React.CSSProperties}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function Marquee() {
  const root = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const active = useActive(root)
  useEffect(() => {
    if (!active) return
    let x = 0
    let push = 0
    const tick = (_: number, ms: number) => {
      const half = (row.current?.scrollWidth ?? 0) / 2
      if (!half || !row.current) return
      // Moves against the scroll direction, faster when the page moves faster.
      const v = scrollVelocity()
      push += (v - push) * 0.1
      const dir = push < -0.5 ? 1 : -1
      x += dir * (0.05 * ms + Math.min(24, Math.abs(push) * 0.35))
      x = ((x % half) - half) % half
      row.current.style.transform = `translateX(${x}px)`
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [active])
  const text = useMemo(() => allSkills.map((s) => <span key={s} data-text={s} />), [])
  return (
    <div ref={root} className="marquee" aria-hidden="true">
      <div ref={row}>
        <div>{text}</div>
        <div>{text}</div>
      </div>
    </div>
  )
}

export function Toolkit() {
  const roomy = useMedia(
    '(min-width: 1180px) and (hover: hover) and (prefers-reduced-motion: no-preference)',
  )
  return (
    <section id="toolkit" className="section toolkit" aria-labelledby="toolkit-title">
      <div className="wrap">
        <div className="section-head">
          <SplitText id="toolkit-title">The *toolkit*</SplitText>
          <p data-reveal>
            {roomy
              ? 'Drag to spin. Pick a skill to see where it was used.'
              : 'Languages, platforms and practices, grouped by the kind of work.'}
          </p>
        </div>
        {roomy ? <Orbit /> : <Chips />}
      </div>
      <Marquee />
    </section>
  )
}
