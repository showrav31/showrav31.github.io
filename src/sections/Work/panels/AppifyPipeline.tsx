import { useEffect, useRef, useState } from 'react'
import { Bug, Check, LoaderCircle, MessageSquare, Rocket } from 'lucide-react'
import { DeviceFrame } from '../../../components/DeviceFrame'
import { roles } from '../../../data/profile'
import { BRAND } from '../../../lib/confetti'
import { useActive } from '../../../lib/useInView'

const role = roles[2]
const LOOP = 11
const clamp = (v: number) => Math.min(1, Math.max(0, v))

type Token = [text: string, kind?: 'kw' | 'fn' | 'str']
const code: Token[][] = [
  [['async function ', 'kw'], ['createOrder', 'fn'], ['(payload) {']],
  [['  const ', 'kw'], ['items = payload.items']],
  [['  const ', 'kw'], ['total = '], ['sum', 'fn'], ['(items)']],
  [['  return ', 'kw'], ['api.'], ['post', 'fn'], ['('], ["'/orders'", 'str'], [', {']],
  [['    items, total,']],
  [['  })']],
  [['}']],
]
const fixed: Token[] = [['  const ', 'kw'], ['items = payload?.items ?? []']]
const length = (tokens: Token[]) => tokens.reduce((n, [t]) => n + t.length, 0)
const total = code.reduce((n, l) => n + length(l), 0)

function Line({ tokens, chars }: { tokens: Token[]; chars: number }) {
  let left = chars
  return (
    <>
      {tokens.map(([text, kind], i) => {
        const part = text.slice(0, Math.max(0, left))
        left -= text.length
        return (
          <span key={i} className={kind ? `tok-${kind}` : undefined}>
            {part}
          </span>
        )
      })}
    </>
  )
}

const steps = ['Lint', 'Tests', 'Code review', 'QA', 'Release']
// The second each step begins. Code review waits for the fix.
const stepStart = [2.7, 3.4, 4.2, 7.1, 7.9]
const stepEnd = [3.3, 4.1, 7, 7.8, 8.6]

const board = [
  { name: 'Order API', at: [0, 2.5, 4.2, 8.7] },
  { name: 'Empty state', at: [0, 5, 7.4, 99] },
  { name: 'Docs', at: [0, 8, 99, 99] },
]
const columns = ['To do', 'In progress', 'Review', 'Done']

export default function AppifyPipeline() {
  const ref = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useActive(ref)
  // With motion off, the panel rests on its finished state.
  const [t, setT] = useState(LOOP)
  const fired = useRef(false)

  useEffect(() => {
    if (!active) return
    let clock = 0
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      clock += Math.min(0.2, (now - last) / 1000)
      last = now
      if (clock > LOOP) {
        clock = 0
        fired.current = false
      }
      setT(clock)
    }, 50)
    return () => window.clearInterval(id)
  }, [active])

  const released = t >= stepEnd[4]
  useEffect(() => {
    if (!released || fired.current || !active || !canvas.current) return
    fired.current = true
    const target = canvas.current
    import('canvas-confetti').then(({ default: confetti }) => {
      confetti.create(target, { resize: true })({
        particleCount: 46,
        spread: 70,
        startVelocity: 22,
        scalar: 0.7,
        ticks: 90,
        origin: { x: 0.8, y: 0.75 },
        colors: BRAND,
      })
    })
  }, [released, active])

  const typed = Math.floor(clamp(t / 2.5) * total)
  const bug = t > 3.8 && t < 5.6
  const comment = t > 4.4 && t < 6.9
  const fixing = clamp((t - 5.6) / 0.9)
  const caretLine = (() => {
    let n = typed
    for (let i = 0; i < code.length; i++) {
      n -= length(code[i])
      if (n <= 0) return i
    }
    return code.length - 1
  })()

  let used = 0
  return (
    <div ref={ref} className={`panel ${active ? 'is-running' : ''}`}>
      <DeviceFrame title="Release Pipeline" caption={role.caption} summary={role.panelSummary}>
        <div className="release">
          <div className="editor">
            <span className="tile-name">orders.ts</span>
            <pre>
              {code.map((tokens, i) => {
                const chars = typed - used
                used += length(tokens)
                const isFix = i === 1 && fixing > 0
                const line = isFix ? fixed : tokens
                return (
                  <div key={i} className={`code-line ${isFix ? 'is-fixed' : ''}`}>
                    <i>{i + 1}</i>
                    <span className={i === 1 && bug ? 'squiggle' : undefined}>
                      <Line
                        tokens={line}
                        chars={isFix ? Math.ceil(fixing * length(fixed)) : chars}
                      />
                    </span>
                    {(isFix ? fixing < 1 && fixing > 0 : typed < total && caretLine === i) && <u />}
                    {i === 1 && bug && (
                      <em>
                        <Bug size={11} /> bug
                      </em>
                    )}
                  </div>
                )
              })}
            </pre>
            <div className={`review ${comment ? 'is-on' : ''}`}>
              <MessageSquare size={14} />
              <span>
                <b>Review comment</b>
                Edge case: empty payload
              </span>
            </div>
          </div>
          <ol className="pipeline">
            {steps.map((name, i) => {
              const done = t >= stepEnd[i]
              const busy = !done && t >= stepStart[i]
              return (
                <li key={name} className={done ? 'is-done' : busy ? 'is-busy' : ''}>
                  <span>
                    {done ? (
                      <Check size={13} strokeWidth={3} />
                    ) : busy ? (
                      <LoaderCircle size={13} className="spin" />
                    ) : null}
                  </span>
                  {name}
                </li>
              )
            })}
          </ol>
          <div className="kanban">
            {columns.map((c) => (
              <span key={c}>{c}</span>
            ))}
            {board.map((card, row) => {
              const col = card.at.filter((at) => t >= at).length - 1
              return (
                <b key={card.name} style={{ left: `calc(${col * 25}% + 4px)`, top: 24 + row * 25 }}>
                  {card.name}
                </b>
              )
            })}
          </div>
          <div className={`panel-toast release-toast ${released ? 'is-on' : ''}`}>
            <Rocket size={14} /> Release shipped
          </div>
          <canvas ref={canvas} className="release-confetti" />
        </div>
      </DeviceFrame>
    </div>
  )
}
