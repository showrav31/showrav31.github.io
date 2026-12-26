import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ChartNoAxesColumn,
  Check,
  PackageSearch,
  ShoppingBag,
  Truck,
  Warehouse,
  Workflow,
} from 'lucide-react'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { DeviceFrame } from '../../../components/DeviceFrame'
import { roles } from '../../../data/profile'
import { gsap } from '../../../lib/gsap'
import { useActive } from '../../../lib/useInView'

gsap.registerPlugin(MotionPathPlugin)

const role = roles[1]
const tabs = ['Discovery', 'Platform decision', 'Architecture'] as const
const CYCLE = 7500

const sections = [
  { name: 'Inventory', lines: [92, 70] },
  { name: 'Purchasing', lines: [80, 88] },
  { name: 'Suppliers', lines: [66, 84] },
  { name: 'Fulfillment', lines: [90, 58] },
  { name: 'Finance', lines: [76, 82] },
]

function Discovery() {
  return (
    <div className="doc">
      <p className="doc-title">Requirements document</p>
      {sections.map((s, i) => (
        <div
          key={s.name}
          className="doc-row"
          style={{ '--d': `${0.3 + i * 0.95}s` } as React.CSSProperties}
        >
          <span className="doc-check">
            <Check size={12} strokeWidth={3} />
          </span>
          <div>
            <b style={{ '--n': s.name.length } as React.CSSProperties}>{s.name}</b>
            {s.lines.map((w, l) => (
              <i key={l} style={{ width: `${w}%`, '--l': l } as React.CSSProperties} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const levels = { Low: 1, Med: 2, High: 3 } as const
type Level = keyof typeof levels
const criteria: { name: string; values: [Level, Level, Level] }[] = [
  { name: 'Cost', values: ['Low', 'High', 'Med'] },
  { name: 'Scalability', values: ['High', 'High', 'Med'] },
  { name: 'Integration effort', values: ['Med', 'High', 'Med'] },
  { name: 'Vendor lock-in', values: ['Low', 'High', 'Med'] },
]

function Decision() {
  return (
    <div className="matrix">
      <div className="matrix-row matrix-head">
        <span />
        <span className="is-pick">
          ERPNext + Shopify
          <em>
            <Check size={11} strokeWidth={3} /> Recommended
          </em>
        </span>
        <span>Option B</span>
        <span>Option C</span>
      </div>
      {criteria.map((c, r) => (
        <div key={c.name} className="matrix-row">
          <span>{c.name}</span>
          {c.values.map((v, i) => (
            <span key={i} className={i === 0 ? 'is-pick' : ''}>
              <small>{v}</small>
              <i
                style={
                  {
                    '--w': levels[v] / 3,
                    '--d': `${0.25 + r * 0.22 + i * 0.1}s`,
                  } as React.CSSProperties
                }
              />
            </span>
          ))}
        </div>
      ))}
      <p className="matrix-note">Illustrative levels, not the client&rsquo;s figures.</p>
    </div>
  )
}

const systems = [
  { name: 'Shopify', note: 'Retail storefront', icon: ShoppingBag },
  { name: 'Integration layer', note: 'APIs + webhooks', icon: Workflow },
  { name: 'ERPNext', note: 'Wholesale & back office', icon: Warehouse },
]
const lanes = ['Products', 'Inventory', 'Orders']
const chips = [
  { name: 'Stock alert', icon: PackageSearch },
  { name: 'Purchase suggestion', icon: Truck },
  { name: 'Ops report', icon: ChartNoAxesColumn },
]

function Architecture({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [tall, setTall] = useState(false)
  const [lit, setLit] = useState(0)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setTall(e.contentRect.width < 460))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!root.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })
      gsap.utils.toArray<SVGGElement>('.packet').forEach((packet) => {
        const back = packet.dataset.dir === 'back'
        const path = `#${packet.dataset.path}`
        tl.fromTo(
          packet,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, repeat: -1, repeatDelay: 2.35 },
          Number(packet.dataset.delay),
        ).to(
          packet,
          {
            motionPath: {
              path,
              align: path,
              alignOrigin: [0.5, 0.5],
              start: back ? 1 : 0,
              end: back ? 0 : 1,
            },
            duration: 2.6,
            ease: 'sine.inOut',
            repeat: -1,
          },
          Number(packet.dataset.delay),
        )
      })
      timeline.current = tl
    }, root)
    return () => {
      timeline.current = null
      ctx.revert()
    }
  }, [tall])

  useEffect(() => {
    timeline.current?.paused(!active)
    if (!active) return
    const id = window.setInterval(() => setLit((n) => (n + 1) % chips.length), 1500)
    return () => window.clearInterval(id)
  }, [active, tall])

  // Two layouts: left to right when there is room, top to bottom on phones.
  const [vw, vh] = tall ? [300, 330] : [600, 320]
  const lane = (i: number, half: 0 | 1) => {
    const off = (i - 1) * (tall ? 82 : 78)
    if (tall) {
      const x = 150 + off
      return half ? `M${x} 188V272` : `M${x} 58V142`
    }
    const y = 160 + off
    return half ? `M364 ${y}H470` : `M130 ${y}H236`
  }
  return (
    <div className="arch" ref={root}>
      <svg viewBox={`0 0 ${vw} ${vh}`}>
        {(tall
          ? [
              { x: 20, y: 8, w: 260, h: 50 },
              { x: 20, y: 142, w: 260, h: 46 },
              { x: 20, y: 272, w: 260, h: 50 },
            ]
          : [
              { x: 6, y: 24, w: 124, h: 272 },
              { x: 236, y: 24, w: 128, h: 272 },
              { x: 470, y: 24, w: 124, h: 272 },
            ]
        ).map((b, i) => {
          const { name, note, icon: Icon } = systems[i]
          return (
            <g key={name}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx="12"
                className={`arch-box arch-box-${i}`}
              />
              <foreignObject x={b.x} y={b.y} width={b.w} height={b.h}>
                <div className={`arch-name ${tall ? 'is-tall' : ''} ${i === 1 ? 'is-core' : ''}`}>
                  <Icon size={18} />
                  <b>{name}</b>
                  <small>{note}</small>
                </div>
              </foreignObject>
            </g>
          )
        })}
        {[0, 1].flatMap((half) =>
          lanes.map((name, i) => (
            <path
              key={name + half}
              id={`lane-${half}-${i}`}
              d={lane(i, half as 0 | 1)}
              className="arch-lane"
            />
          )),
        )}
        {!tall &&
          [183, 417].map((x) =>
            lanes.map((name, i) => (
              <text key={name + x} x={x} y={160 + (i - 1) * 78 - 10} className="arch-lane-name">
                {name}
              </text>
            )),
          )}
        {tall &&
          lanes.map((name, i) => (
            <text key={name} x={150 + (i - 1) * 82 + 7} y={90} className="arch-lane-name is-start">
              {name}
            </text>
          ))}
        {[0, 1].flatMap((half) =>
          lanes.flatMap((name, i) =>
            ['go', 'back'].map((dir, d) => (
              <g
                key={name + half + dir}
                className={`packet packet-${d}`}
                data-path={`lane-${half}-${i}`}
                data-dir={dir}
                data-delay={(i * 0.55 + half * 0.8 + d * 1.3).toFixed(2)}
              >
                <rect width={tall ? 9 : 16} height={tall ? 16 : 9} rx="4.5" />
              </g>
            )),
          ),
        )}
      </svg>
      <div className="arch-chips">
        {chips.map(({ name, icon: Icon }, i) => (
          <span key={name} className={i === lit ? 'is-lit' : ''}>
            <Icon size={13} /> {name}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function IntellyonBlueprint() {
  const ref = useRef<HTMLDivElement>(null)
  const active = useActive(ref)
  const [tab, setTab] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!active || !auto) return
    const id = window.setTimeout(() => setTab((t) => (t + 1) % tabs.length), CYCLE)
    return () => window.clearTimeout(id)
  }, [active, auto, tab])

  return (
    <div ref={ref} className={`panel ${active ? 'is-running' : ''}`}>
      <DeviceFrame
        title="Architecture Blueprint"
        caption={role.caption}
        summary={role.panelSummary}
        controls={
          <div className="panel-tabs" role="group" aria-label="Blueprint step">
            {tabs.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={i === tab}
                onClick={() => {
                  setAuto(false)
                  setTab(i)
                }}
              >
                {name}
                {i === tab && auto && active && (
                  <i key={tab} style={{ animationDuration: `${CYCLE}ms` }} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            className="blueprint-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {tab === 0 && <Discovery />}
            {tab === 1 && <Decision />}
            {tab === 2 && <Architecture active={active} />}
          </motion.div>
        </AnimatePresence>
      </DeviceFrame>
    </div>
  )
}
