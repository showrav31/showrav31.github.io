import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { useFocusTrap } from '../lib/focusTrap'
import { lockScroll, scrollToTarget } from '../lib/lenis'
import { MagneticLink, useMagnetic } from './MagneticButton'
import { ThemeToggle } from './ThemeToggle'

const links = [
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]

const ease = [0.16, 1, 0.3, 1] as const

export function goTo(e: React.MouseEvent, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`)
  scrollToTarget(id === 'top' ? 0 : id)
}

function NavLink({ id, label, active }: { id: string; label: string; active: boolean }) {
  const ref = useMagnetic<HTMLAnchorElement>(6)
  return (
    <a
      ref={ref}
      href={`#${id}`}
      className="nav-link"
      aria-current={active ? 'true' : undefined}
      onClick={(e) => goTo(e, id)}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="nav-active"
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        />
      )}
      <span className="relative">{label}</span>
    </a>
  )
}

export function Nav() {
  const [active, setActive] = useState('')
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const line = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLElement>(null)
  useFocusTrap(menu, open)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id)
          else setActive((cur) => (cur === e.target.id ? '' : cur))
        }
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    links.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })

    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (line.current)
        line.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
      if (Math.abs(y - last) < 6) return
      setHidden(y > last && y > 160 && !header.current?.contains(document.activeElement))
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const unlock = lockScroll()
    menu.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const wide = window.matchMedia('(min-width: 900px)')
    const onWide = () => wide.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      unlock()
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <>
      <div className="progress-line" ref={line} aria-hidden="true" />
      <header
        ref={header}
        className={`nav ${hidden && !open ? 'is-hidden' : ''}`}
        onFocus={() => setHidden(false)}
      >
        <div className="nav-pill">
          <a
            href="#top"
            className="nav-brand"
            aria-label="Back to top"
            onClick={(e) => goTo(e, 'top')}
          >
            SD
          </a>
          <nav aria-label="Main" className="nav-links">
            {links.map((l) => (
              <NavLink key={l.id} {...l} active={active === l.id} />
            ))}
          </nav>
          <div className="nav-actions">
            <ThemeToggle />
            <MagneticLink
              small
              className="nav-hire"
              href="#contact"
              onClick={(e) => goTo(e, 'contact')}
            >
              Hire me
            </MagneticLink>
            <button
              type="button"
              className="icon-btn nav-burger"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            className="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            exit={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="menu-half menu-sand"
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.6, ease }}
            />
            <motion.div
              className="menu-half menu-forest"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.6, ease }}
            />
            <button
              type="button"
              className="icon-btn menu-close"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <X size={22} aria-hidden="true" />
            </button>
            <nav aria-label="Menu" className="menu-links">
              {links.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  initial={{ opacity: 0, y: 32 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { delay: 0.2 + i * 0.06, duration: 0.6, ease },
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  onClick={(e) => {
                    setOpen(false)
                    // Let the scroll lock release first.
                    e.preventDefault()
                    setTimeout(() => {
                      history.replaceState(null, '', `#${l.id}`)
                      scrollToTarget(l.id)
                    }, 60)
                  }}
                >
                  {l.label}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
