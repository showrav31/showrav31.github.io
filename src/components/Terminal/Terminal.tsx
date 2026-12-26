import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { useFocusTrap } from '../../lib/focusTrap'
import { lockScroll } from '../../lib/lenis'
import { setState } from '../../lib/store'
import { completions, run } from './commands'

interface Entry {
  id: number
  input?: string
  lines: string[]
}

const PROMPT = 'deb@portfolio:~$'

export default function Terminal() {
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState('')
  const [log, setLog] = useState<Entry[]>([{ id: 0, lines: ["type 'help' to begin"] }])
  const [closing, setClosing] = useState(false)
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const after = useRef<(() => void) | undefined>(undefined)
  useFocusTrap(root, true)

  const close = useCallback((then?: () => void) => {
    after.current = then
    setClosing(true)
  }, [])

  useEffect(() => {
    const unlock = lockScroll()
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      unlock()
      const then = after.current
      if (then) setTimeout(then, 60)
    }
  }, [close])

  useEffect(() => {
    screen.current?.scrollTo(0, screen.current.scrollHeight)
  }, [log])

  const submit = () => {
    const result = run(value)
    if (value.trim()) history.current.push(value)
    cursor.current = history.current.length
    setValue('')
    setLog((l) =>
      result.clear ? [] : [...l, { id: Date.now(), input: value, lines: result.lines }],
    )
    if (result.exit) setTimeout(() => close(result.exit), 450)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const h = history.current
      cursor.current = Math.max(
        0,
        Math.min(h.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)),
      )
      setValue(h[cursor.current] ?? '')
    } else if (e.key === 'Tab' && !e.shiftKey && value) {
      // With text typed, Tab completes. With an empty line it moves on, so focus is never stuck.
      const hits = completions.filter((c) => c.startsWith(value.toLowerCase()))
      if (!hits.length || hits[0] === value) return
      e.preventDefault()
      e.stopPropagation()
      e.nativeEvent.stopImmediatePropagation()
      if (hits.length === 1) setValue(hits[0])
      else setLog((l) => [...l, { id: Date.now(), input: value, lines: [hits.join('   ')] }])
    }
  }

  return (
    <div className="term-wrap" onClick={(e) => e.target === e.currentTarget && close()}>
      <motion.div
        ref={root}
        className="term"
        role="dialog"
        aria-modal="true"
        aria-label="Terminal"
        initial={{ y: '105%' }}
        animate={{ y: closing ? '105%' : 0 }}
        transition={{
          duration: closing ? 0.28 : 0.6,
          ease: closing ? [0.65, 0, 0.35, 1] : [0.16, 1, 0.3, 1],
        }}
        onAnimationComplete={() => closing && setState({ terminalOpen: false })}
      >
        <div className="term-bar">
          <span className="device-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>deb@portfolio</span>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close terminal"
            onClick={() => close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div
          ref={screen}
          className="term-screen"
          data-lenis-prevent
          onClick={() => !window.getSelection()?.toString() && input.current?.focus()}
        >
          <div role="log" aria-live="polite">
            {log.map((entry) => (
              <div key={entry.id}>
                {entry.input !== undefined && (
                  <p>
                    <b>{PROMPT}</b> {entry.input}
                  </p>
                )}
                {entry.lines.map((l, i) => (
                  <pre key={i}>
                    {entry.id === 0 && <b>{PROMPT} </b>}
                    {l}
                  </pre>
                ))}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <label htmlFor="term-input">{PROMPT}</label>
            <input
              ref={input}
              id="term-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
            />
          </form>
        </div>
      </motion.div>
    </div>
  )
}
