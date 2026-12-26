import { useEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from './media'

export function useInView(ref: RefObject<Element | null>, rootMargin = '0px', once = false) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (once && entry.isIntersecting) io.disconnect()
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, once])
  return inView
}

export function usePageVisible() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return visible
}

/** True only while the element is on screen, the tab is visible and motion is welcome. */
export function useActive(ref: RefObject<Element | null>) {
  const inView = useInView(ref)
  const visible = usePageVisible()
  const reduced = useReducedMotion()
  return inView && visible && !reduced
}
