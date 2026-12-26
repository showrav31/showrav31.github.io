import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { TriangleAlert } from 'lucide-react'
import { area, curveMonotoneX, line } from 'd3-shape'
import { scaleLinear } from 'd3-scale'
import { DeviceFrame } from '../../../components/DeviceFrame'
import { roles } from '../../../data/profile'
import { useEdmontonTime } from '../../../lib/time'
import { useActive } from '../../../lib/useInView'

const role = roles[0]
const W = 300
const H = 110

/** Synthetic two-peak daily curve plus noise. No real data anywhere in this file. */
const demand = (i: number) => {
  const h = (i * 0.75) % 24
  const peak = (at: number, spread: number) => Math.exp(-((h - at) ** 2) / spread)
  return 0.16 + 0.5 * peak(9, 8) + 0.72 * peak(18.5, 10) + Math.random() * 0.09
}

const N = 40
const STEP = W / (N - 2)

function DemandStream({ active }: { active: boolean }) {
  const next = useRef(N)
  const group = useRef<SVGGElement>(null)
  const [points, setPoints] = useState(() => Array.from({ length: N }, (_, i) => demand(i)))

  useEffect(() => {
    if (!active) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      if (now - last >= 800) {
        last = now
        setPoints((p) => [...p.slice(1), demand(next.current++)])
      }
      group.current?.setAttribute('transform', `translate(${(-(now - last) / 800) * STEP} 0)`)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])

  const y = scaleLinear([0, 1], [H - 4, 8])
  const top =
    line<number>(
      (_, i) => i * STEP,
      (d) => y(d),
    ).curve(curveMonotoneX)(points) ?? ''
  const fill =
    area<number>(
      (_, i) => i * STEP,
      H,
      (d) => y(d),
    ).curve(curveMonotoneX)(points) ?? ''
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart">
      <defs>
        <linearGradient id="demand-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={y(g)} y2={y(g)} className="chart-grid" />
      ))}
      <g ref={group}>
        <path d={fill} fill="url(#demand-fill)" />
        <path d={top} className="chart-line" />
      </g>
    </svg>
  )
}

const actual = Array.from({ length: 22 }, (_, i) => 0.4 + 0.16 * Math.sin(i / 2.1) + i * 0.007)
const forecast = Array.from({ length: 15 }, (_, i) => {
  const k = i + 21
  return i === 0 ? actual[21] : 0.4 + 0.16 * Math.sin(k / 2.1) + k * 0.0085
})

function Forecast({ active }: { active: boolean }) {
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setRun((r) => r + 1), 9000)
    return () => window.clearInterval(id)
  }, [active])

  const x = scaleLinear([0, 35], [0, W])
  const y = scaleLinear([0.1, 0.95], [H - 6, 8])
  const past =
    line<number>(
      (_, i) => x(i),
      (d) => y(d),
    ).curve(curveMonotoneX)(actual) ?? ''
  const ahead =
    line<number>(
      (_, i) => x(i + 21),
      (d) => y(d),
    ).curve(curveMonotoneX)(forecast) ?? ''
  const band =
    area<number>(
      (_, i) => x(i + 21),
      (d, i) => y(d - i * 0.013),
      (d, i) => y(d + i * 0.013),
    ).curve(curveMonotoneX)(forecast) ?? ''
  const today = x(21)
  return (
    <div className="chart-labelled">
      <svg key={run} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart">
        <line x1={today} x2={today} y1="0" y2={H} className="chart-today" />
        <g className={active ? 'draw-ahead' : ''}>
          <path d={band} fill="var(--accent)" opacity=".16" />
          <path d={ahead} className="chart-line chart-dashed" />
        </g>
        <path d={past} className={`chart-line ${active ? 'draw-past' : ''}`} pathLength={1} />
      </svg>
      <span style={{ left: 0 }}>Actual</span>
      <span style={{ left: '60%' }}>Today</span>
      <span style={{ right: 0 }}>Next month</span>
    </div>
  )
}

const CELLS = Array.from({ length: 24 }, (_, i) => `CH-${String(i + 1).padStart(2, '0')}`)

function HealthGrid({ active }: { active: boolean }) {
  const [warn, setWarn] = useState<number | null>(null)
  useEffect(() => {
    if (!active) {
      setWarn(null)
      return
    }
    let timer = 0
    const raise = () => {
      setWarn(Math.floor(Math.random() * CELLS.length))
      timer = window.setTimeout(clear, 3000)
    }
    const clear = () => {
      setWarn(null)
      timer = window.setTimeout(raise, 2200)
    }
    timer = window.setTimeout(raise, 1400)
    return () => window.clearTimeout(timer)
  }, [active])
  return (
    <div className="health">
      <div className="health-grid">
        {CELLS.map((id, i) => (
          <span key={id} className={i === warn ? 'is-warn' : ''}>
            {i === warn ? <TriangleAlert size={11} /> : <i />}
            <b>{id}</b>
          </span>
        ))}
      </div>
      <AnimatePresence>
        {warn !== null && (
          <motion.div
            className="panel-toast"
            initial={{ x: '40%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <TriangleAlert size={14} />
            Early warning: unusual session pattern
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Regions() {
  const nodes = [
    { x: 74, y: 62, name: 'Region A' },
    { x: 156, y: 40, name: 'Region B' },
    { x: 236, y: 70, name: 'Region C' },
  ]
  return (
    <svg viewBox="0 0 300 120" className="regions">
      <path d="M20 66C24 28 62 22 96 26S150 8 192 14s88 12 92 48-40 46-84 42-60 10-104 6S16 100 20 66Z" />
      <path d="M112 25c10 26-4 52 4 84M196 15c-10 30 12 58 4 89" className="regions-cut" />
      <polyline points={nodes.map((n) => `${n.x},${n.y}`).join(' ')} className="regions-link" />
      {nodes.map((n, i) => (
        <g key={n.name} transform={`translate(${n.x} ${n.y})`}>
          <circle r="7" className="regions-pulse" style={{ animationDelay: `${i * 0.7}s` }} />
          <circle r="5" className="regions-node" />
          <text y="22" textAnchor="middle">
            {n.name}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default function MitacsConsole() {
  const ref = useRef<HTMLDivElement>(null)
  const active = useActive(ref)
  const time = useEdmontonTime(true)
  const tiles = useMemo(
    () => [
      { name: 'Demand stream', view: (on: boolean) => <DemandStream active={on} /> },
      { name: 'Forecast vs. actual', view: (on: boolean) => <Forecast active={on} /> },
      { name: 'Charger health', view: (on: boolean) => <HealthGrid active={on} /> },
      { name: 'Regions', view: () => <Regions /> },
    ],
    [],
  )
  return (
    <div ref={ref} className={`panel ${active ? 'is-running' : ''}`}>
      <DeviceFrame
        title="Network Ops Console"
        right={
          <>
            <i className="pulse" /> Live <span className="tabular">{time}</span>
          </>
        }
        caption={role.caption}
        summary={role.panelSummary}
      >
        <div className="tiles">
          {tiles.map((t) => (
            <div key={t.name} className="tile">
              <span className="tile-name">{t.name}</span>
              <div className="tile-view">{t.view(active)}</div>
            </div>
          ))}
        </div>
      </DeviceFrame>
    </div>
  )
}
