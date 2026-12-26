import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Pause, Play, ShieldAlert } from 'lucide-react'
import { useActive } from '../../../lib/useInView'

interface Tx {
  id: number
  merchant: string
  amount: number
  time: string
  risk: number
}

// Synthetic categories with a typical amount and how often they look unusual.
const kinds: [string, number, number][] = [
  ['Groceries', 64, 0.05],
  ['Fuel', 58, 0.08],
  ['Restaurant', 41, 0.05],
  ['Online retail', 120, 0.22],
  ['Electronics', 640, 0.34],
  ['Travel', 880, 0.3],
  ['Gift cards', 300, 0.45],
  ['Transit', 4, 0.02],
]
const KEEP = 160
const ease = [0.16, 1, 0.3, 1] as const

let nextId = 0
function makeTx(at: Date): Tx {
  const [merchant, typical, odd] = kinds[Math.floor(Math.random() * kinds.length)]
  const strange = Math.random() < odd
  const amount = typical * (strange ? 1.6 + Math.random() * 3 : 0.5 + Math.random() * 0.9)
  const risk = strange ? 0.5 + Math.random() * 0.48 : 0.03 + Math.random() ** 1.8 * 0.55
  return {
    id: nextId++,
    merchant,
    amount,
    time: at.toLocaleTimeString('en-CA', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
    risk: Math.round(risk * 100) / 100,
  }
}

function Row({ tx, flagged }: { tx: Tx; flagged: boolean }) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease }}
      className={flagged ? 'tx is-flagged' : 'tx'}
    >
      <span className="tx-time tabular">{tx.time}</span>
      <span className="tx-name">
        {flagged && <ShieldAlert size={14} aria-hidden="true" />}
        {tx.merchant}
      </span>
      <span className="tx-amount tabular">${tx.amount.toFixed(2)}</span>
      <span className="tx-risk">
        <i aria-hidden="true">
          <b style={{ transform: `scaleX(${tx.risk})` }} />
        </i>
        <span className="tabular">
          <span className="sr-only">Risk </span>
          {tx.risk.toFixed(2)}
        </span>
      </span>
    </motion.li>
  )
}

export function FraudMonitor() {
  const ref = useRef<HTMLDivElement>(null)
  const active = useActive(ref)
  const [paused, setPaused] = useState(false)
  const [sensitivity, setSensitivity] = useState(40)
  const [items, setItems] = useState<Tx[]>(() => {
    const now = Date.now()
    return Array.from({ length: 24 }, (_, i) => makeTx(new Date(now - i * 1100)))
  })

  useEffect(() => {
    if (!active || paused) return
    const id = window.setInterval(
      () => setItems((list) => [makeTx(new Date()), ...list].slice(0, KEEP)),
      1100,
    )
    return () => window.clearInterval(id)
  }, [active, paused])

  const threshold = 0.95 - (sensitivity / 100) * 0.75
  const flagged = items.filter((t) => t.risk >= threshold)
  const cleared = items.filter((t) => t.risk < threshold)

  return (
    <div ref={ref} className="demo fraud">
      <div className="fraud-controls">
        <label htmlFor="sensitivity">
          <span>
            <b>Sensitivity</b>
            <span className="tabular"> Flags risk at {threshold.toFixed(2)} or higher</span>
          </span>
          <input
            id="sensitivity"
            type="range"
            min={0}
            max={100}
            step={5}
            value={sensitivity}
            aria-valuetext={`${sensitivity} percent. Flags risk at ${threshold.toFixed(2)} or higher`}
            onChange={(e) => setSensitivity(Number(e.target.value))}
          />
        </label>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          {paused ? 'Resume stream' : 'Pause stream'}
        </button>
      </div>
      <div className="fraud-cols">
        <section aria-label="Cleared transactions">
          <h4>
            Cleared <b className="tabular">{cleared.length}</b>
          </h4>
          <ul>
            <AnimatePresence initial={false} mode="popLayout">
              {cleared.slice(0, 7).map((tx) => (
                <Row key={tx.id} tx={tx} flagged={false} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
        <section aria-label="Flagged transactions" className="fraud-flagged">
          <h4>
            <ShieldAlert size={16} aria-hidden="true" /> Flagged{' '}
            <b className="tabular">{flagged.length}</b>
          </h4>
          <ul>
            <AnimatePresence initial={false} mode="popLayout">
              {flagged.slice(0, 7).map((tx) => (
                <Row key={tx.id} tx={tx} flagged />
              ))}
            </AnimatePresence>
          </ul>
          {!flagged.length && <p className="fraud-empty">Nothing flagged at this level.</p>}
        </section>
      </div>
    </div>
  )
}
