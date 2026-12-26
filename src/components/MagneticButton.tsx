import { useEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react'
import { gsap } from '../lib/gsap'

/** Pulls the element toward a fine pointer, at most `max` px. */
export function useMagnetic<T extends HTMLElement>(max = 10) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches)
      return
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x(((e.clientX - r.left - r.width / 2) / r.width) * 2 * max)
      y(((e.clientY - r.top - r.height / 2) / r.height) * 2 * max)
    }
    const leave = () => {
      x(0)
      y(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [max])
  return ref
}

type Variant = { variant?: 'solid' | 'outline' | 'ghost'; small?: boolean }

const classes = ({ variant = 'solid', small }: Variant, extra = '') =>
  `btn btn-${variant} ${small ? 'btn-sm' : ''} ${extra}`

export function MagneticLink({
  variant,
  small,
  className,
  ...rest
}: Variant & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useMagnetic<HTMLAnchorElement>()
  return <a ref={ref} className={classes({ variant, small }, className)} {...rest} />
}

export function MagneticButton({
  variant,
  small,
  className,
  ...rest
}: Variant & ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useMagnetic<HTMLButtonElement>()
  return (
    <button ref={ref} type="button" className={classes({ variant, small }, className)} {...rest} />
  )
}
