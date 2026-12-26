import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { gsap } from '../lib/gsap'
import { useReducedMotion } from '../lib/media'
import { useInView } from '../lib/useInView'

function RollUp({ to, from = 0 }: { to: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, '0px 0px -10% 0px', true)
  const reduced = useReducedMotion()
  const [value, setValue] = useState(to)
  useEffect(() => {
    if (!seen || reduced) return
    const state = { v: from }
    const tween = gsap.to(state, {
      v: to,
      duration: 1.4,
      ease: 'expo.out',
      onUpdate: () => setValue(Math.round(state.v)),
    })
    return () => {
      tween.kill()
      setValue(to)
    }
  }, [seen, reduced, to, from])
  return (
    <span ref={ref} className="tabular">
      {value}
    </span>
  )
}

export function About() {
  const statement = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !statement.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.fill-word',
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: {
            trigger: statement.current,
            start: 'top 82%',
            end: 'bottom 48%',
            scrub: 0.4,
          },
        },
      )
    }, statement)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" ref={statement} className="about-statement">
          {profile.statement.split(' ').map((word, i) => (
            <span key={i} className="fill-word">
              {word}{' '}
            </span>
          ))}
        </h2>
        <div className="about-grid">
          <dl className="facts">
            <div data-reveal>
              <dd>
                <RollUp from={2000} to={2026} />
              </dd>
              <dt>M.Sc. IT — CUE, Dec 2026</dt>
            </div>
            <div data-reveal style={{ '--i': 1 } as React.CSSProperties}>
              <dd>GSS</dd>
              <dt>Alberta Innovates GSS scholar</dt>
            </div>
            <div data-reveal style={{ '--i': 2 } as React.CSSProperties}>
              <dd>
                <RollUp to={3} />
              </dd>
              <dt>3 roles across 2 countries</dt>
            </div>
          </dl>
          <p className="about-summary" data-reveal>
            {profile.summary}
          </p>
        </div>
      </div>
    </section>
  )
}
