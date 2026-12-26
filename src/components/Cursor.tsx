import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { useMedia } from '../lib/media'

/** Dot plus spring-following ring. Elements opt into a label with data-cursor="View". */
export function Cursor() {
  const enabled = useMedia(
    '(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)',
  )
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [hot, setHot] = useState(false)

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    const root = document.documentElement
    const targets = [dot.current, ring.current]
    const dx = gsap.quickSetter(dot.current, 'x', 'px')
    const dy = gsap.quickSetter(dot.current, 'y', 'px')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    let shown = false

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      dx(e.clientX)
      dy(e.clientY)
      if (!shown) {
        shown = true
        gsap.set(ring.current, { x: e.clientX, y: e.clientY })
        root.classList.add('has-cursor')
      }
      rx(e.clientX)
      ry(e.clientY)
      const el = e.target instanceof Element ? e.target : null
      const interactive = el?.closest('a, button, input, [role="tab"], summary')
      const labelled = el?.closest('[data-cursor]')
      // A control inside a labelled area keeps its own plain hover state.
      const useLabel =
        labelled && (!interactive || labelled === interactive || interactive.contains(labelled))
      setLabel(useLabel ? (labelled.getAttribute('data-cursor') ?? '') : '')
      setHot(Boolean(interactive))
    }
    const leave = () => {
      shown = false
      root.classList.remove('has-cursor')
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      root.classList.remove('has-cursor')
      gsap.killTweensOf(targets)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div className={`cursor ${label ? 'is-label' : ''} ${hot ? 'is-hot' : ''}`} aria-hidden="true">
      <div ref={ring} className="cursor-ring">
        <span>{label}</span>
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}
