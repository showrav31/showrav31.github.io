import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { useReducedMotion } from '../lib/media'
import { SplitText } from './SplitText'

/** Section opener: the sand and forest panels slide into line from opposite directions. */
export function SplitBand({ id, title, text }: { id: string; title: string; text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !ref.current) return
    const ctx = gsap.context(() => {
      const scrollTrigger = {
        trigger: ref.current,
        start: 'top bottom',
        end: 'top 35%',
        scrub: 0.3,
      }
      gsap.fromTo('.band-sand', { yPercent: -70 }, { yPercent: 0, ease: 'none', scrollTrigger })
      gsap.fromTo('.band-forest', { yPercent: 70 }, { yPercent: 0, ease: 'none', scrollTrigger })
    }, ref)
    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={ref} className="band">
      <div className="band-half band-sand">
        <SplitText id={id}>{title}</SplitText>
      </div>
      <div className="band-half band-forest">
        <p>{text}</p>
      </div>
    </div>
  )
}
