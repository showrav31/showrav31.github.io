import { lazy, Suspense, useEffect, useRef } from 'react'
import { ArrowUpRight, Copy, Mail } from 'lucide-react'
import { SplitText } from '../../components/SplitText'
import { profile } from '../../data/profile'
import { gsap } from '../../lib/gsap'
import { useReducedMotion } from '../../lib/media'
import { showToast, useStore } from '../../lib/store'
import { useInView } from '../../lib/useInView'

const LoadBalancerGame = lazy(() => import('./LoadBalancerGame'))

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
    showToast('Copied')
  } catch {
    showToast(profile.email)
  }
}

export function Contact() {
  const root = useRef<HTMLElement>(null)
  const near = useInView(root, '700px 0px', true)
  const started = useStore((s) => s.gameStarts > 0)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !root.current || !window.matchMedia('(min-width: 1000px)').matches) return
    const ctx = gsap.context(() => {
      const scrollTrigger = {
        trigger: root.current,
        start: 'top bottom',
        end: 'top 30%',
        scrub: 0.3,
      }
      gsap.fromTo('.contact-sand', { y: -90 }, { y: 0, ease: 'none', scrollTrigger })
      gsap.fromTo('.contact-forest', { y: 90 }, { y: 0, ease: 'none', scrollTrigger })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-half contact-sand">
        <div className="contact-inner">
          <p className="contact-available">
            <i className="pulse" aria-hidden="true" /> {profile.availability}
          </p>
          <SplitText id="contact-title">Let’s build something *that lasts.*</SplitText>
          <div className="contact-email" data-cursor="Copy">
            <a href={`mailto:${profile.email}`}>
              <Mail size={18} aria-hidden="true" />
              {profile.email}
            </a>
            <button type="button" onClick={copyEmail} data-cursor="Copy">
              <Copy size={16} aria-hidden="true" /> Copy
              <span className="sr-only"> email address</span>
            </button>
          </div>
          <ul className="contact-links">
            {[
              { name: 'LinkedIn', href: profile.linkedin },
              { name: 'GitHub', href: profile.github },
            ].map((l) => (
              <li key={l.name}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.name}
                  <ArrowUpRight size={30} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="contact-half contact-forest">
        <div className="contact-inner">
          <div id="game" className="game-slot">
            {(near || started) && (
              <Suspense fallback={null}>
                <LoadBalancerGame />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
