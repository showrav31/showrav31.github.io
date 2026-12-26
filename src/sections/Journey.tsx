import { useEffect, useRef } from 'react'
import { Award, GraduationCap } from 'lucide-react'
import { SplitBand } from '../components/SplitBand'
import { StatusPill } from '../components/StatusPill'
import { award, certifications, education } from '../data/profile'
import { gsap } from '../lib/gsap'
import { useReducedMotion } from '../lib/media'

const [msc, bsc] = education

const nodes = [
  { when: '2019 – 2022', title: bsc.degree, text: `${bsc.school}, ${bsc.place}`, notes: bsc.notes },
  { when: '2023 – 2025', title: 'Appifylab', text: 'Software Engineer, Sylhet, Bangladesh' },
  {
    when: 'Sept 2025',
    title: `${msc.degree} begins`,
    text: `${msc.school}, ${msc.place}`,
    notes: msc.notes,
  },
  { when: '2026', title: 'Alberta Innovates GSS', text: 'Graduate Student Scholarship awarded' },
  { when: 'Jul 2026', title: 'Mitacs Accelerate Program', text: 'Research Assistant' },
  { when: 'Aug – Nov 2026', title: 'Intellyon Inc.', text: 'Technical Lead, Digital Operations' },
  { when: 'Dec 2026', title: `${msc.degree} complete`, text: msc.school },
]

function AwardCard() {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      className="foil"
      data-reveal
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        ref.current?.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
        ref.current?.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
      }}
    >
      <Award size={34} strokeWidth={1.4} aria-hidden="true" />
      <h3>{award.title}</h3>
      <p>{award.text}</p>
      <p className="mono">
        {award.org}
        <br />
        {award.dates}
      </p>
    </div>
  )
}

export function Journey() {
  const root = useRef<HTMLOListElement>(null)
  const path = useRef<SVGPathElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const ink = path.current
    if (reduced || !root.current || !ink) return
    const items = [...root.current.querySelectorAll('li')]
    items.forEach((li) => li.classList.remove('is-past'))
    const tween = gsap.fromTo(
      ink,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 65%',
          end: 'bottom 60%',
          scrub: 0.3,
          onUpdate: () => {
            const mark = window.innerHeight * 0.64
            items.forEach((li) =>
              li.classList.toggle('is-past', li.getBoundingClientRect().top < mark),
            )
          },
        },
      },
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      items.forEach((li) => li.classList.add('is-past'))
      ink.style.strokeDashoffset = '0'
    }
  }, [reduced])

  return (
    <section id="journey" className="journey" aria-labelledby="journey-title">
      <SplitBand
        id="journey-title"
        title="The *journey*"
        text="From computer science in Sylhet to an M.Sc. in Edmonton."
      />
      <div className="wrap journey-grid">
        <div className="timeline">
          <svg viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 0V100" className="timeline-track" vectorEffect="non-scaling-stroke" />
            <path ref={path} d="M1 0V100" pathLength={1} className="timeline-ink" />
          </svg>
          <ol ref={root}>
            {nodes.map((n) => (
              <li key={n.title} className="is-past">
                <span className="mono">{n.when}</span>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
                {n.notes?.map((note) => (
                  <p key={note} className="timeline-note">
                    {note}
                  </p>
                ))}
              </li>
            ))}
            <li className="is-next">
              <span className="mono">Jan 2027</span>
              <h3>Next: full-time, Jan 2027</h3>
              <p>Open to full-time roles.</p>
            </li>
          </ol>
        </div>
        <div className="journey-side">
          <AwardCard />
          <div id="certifications" className="certs">
            <h3 className="certs-title" data-reveal>
              Certifications
            </h3>
            {certifications.map((c) => (
              <article key={c.title} className="cert" data-reveal>
                <div className="cert-top">
                  <GraduationCap size={22} strokeWidth={1.5} aria-hidden="true" />
                  <StatusPill live={!c.done} label={c.status} />
                </div>
                <h4>{c.title}</h4>
                <p className="cert-org">{c.org}</p>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
