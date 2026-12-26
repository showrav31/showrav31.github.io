import { useEffect, useRef, useState } from 'react'
import { useActive, useInView } from '../../../lib/useInView'
import type { Stage } from '../../../types'

/** Stages on a line that draws itself. They light up in turn until the visitor picks one. */
export function SystemDiagram({ stages }: { stages: Stage[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, '0px 0px -15% 0px', true)
  const active = useActive(ref)
  const [current, setCurrent] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!active || held) return
    const id = window.setInterval(() => setCurrent((c) => (c + 1) % stages.length), 2200)
    return () => window.clearInterval(id)
  }, [active, held, stages.length])

  const pick = (i: number) => {
    setHeld(true)
    setCurrent(i)
  }

  return (
    <div
      ref={ref}
      className={`diagram ${seen ? 'is-drawn' : ''}`}
      style={{ '--count': stages.length } as React.CSSProperties}
      onPointerLeave={() => setHeld(false)}
      onBlur={() => setHeld(false)}
    >
      <svg
        className="diagram-line"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <path d="M0 50H100" pathLength={1} className="is-wide" vectorEffect="non-scaling-stroke" />
        <path d="M50 0V100" pathLength={1} className="is-tall" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol>
        {stages.map((s, i) => (
          <li key={s.name} style={{ '--i': i } as React.CSSProperties}>
            <button
              type="button"
              className={i === current ? 'is-on' : i < current ? 'is-past' : ''}
              aria-describedby={`stage-note-${i}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)}
              onFocus={() => pick(i)}
              onClick={() => pick(i)}
            >
              <i aria-hidden="true" />
              <span>{s.name}</span>
            </button>
            <p id={`stage-note-${i}`} className={i === current ? 'is-on' : ''}>
              {s.note}
            </p>
          </li>
        ))}
      </ol>
      <p className="diagram-note" aria-hidden="true">
        {stages[current].note}
      </p>
    </div>
  )
}
