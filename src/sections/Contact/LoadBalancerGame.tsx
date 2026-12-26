import { useCallback, useEffect, useRef, useState } from 'react'
import { CarFront, Play, PlugZap, RotateCcw, TriangleAlert, Zap } from 'lucide-react'
import { useStore } from '../../lib/store'
import { usePageVisible, useInView } from '../../lib/useInView'
import { CAPACITY, load, newGame, plugIn, smartMove, step, type Car, type Game } from './engine'

const BEST = 'load-balancer-best'

function readBest() {
  try {
    const raw = localStorage.getItem(BEST)
    return raw === null ? null : Number(raw)
  } catch {
    return null
  }
}

function Battery({ value }: { value: number }) {
  return (
    <span className="g-battery" aria-hidden="true">
      <i style={{ transform: `scaleX(${value / 100})` }} />
    </span>
  )
}

const describe = (car: Car) => `battery ${Math.floor(car.battery)}%, draws ${car.draw} units`

export default function LoadBalancerGame() {
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const visible = usePageVisible()
  const starts = useStore((s) => s.gameStarts)
  const seenStarts = useRef(0)
  const [game, setGame] = useState<Game>(() => newGame('idle', () => 0.5))
  const [selected, setSelected] = useState<number | null>(null)
  const [smart, setSmart] = useState(false)
  const [assisted, setAssisted] = useState(false)
  const [best, setBest] = useState<number | null>(null)
  const bays = useRef<(HTMLButtonElement | null)[]>([])
  const queue = useRef<HTMLDivElement>(null)

  useEffect(() => setBest(readBest()), [])

  const start = useCallback(() => {
    setSelected(null)
    setAssisted(false)
    setGame(newGame('playing'))
  }, [])

  useEffect(() => {
    if (starts === seenStarts.current) return
    seenStarts.current = starts
    start()
    root.current?.focus({ preventScroll: true })
  }, [starts, start])

  const playing = game.phase === 'playing'

  useEffect(() => {
    if (!playing || !inView || !visible) return
    let last = performance.now()
    let think = 0
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      think += dt
      const move = smart && think > 0.45
      if (move) think = 0
      setGame((g) => {
        const next = step(g, dt)
        const choice = move ? smartMove(next) : null
        return choice ? plugIn(next, choice.carId, choice.bay) : next
      })
    }, 60)
    return () => window.clearInterval(id)
  }, [playing, inView, visible, smart])

  useEffect(() => {
    if (smart && playing) setAssisted(true)
  }, [smart, playing])

  useEffect(() => {
    if (game.phase !== 'over' || assisted) return
    setBest((b) => {
      if (b !== null && b >= game.score) return b
      try {
        localStorage.setItem(BEST, String(game.score))
      } catch {
        /* best score lasts for this visit only */
      }
      return game.score
    })
  }, [game.phase, game.score, assisted])

  // A selected car can leave on its own.
  const chosen = game.queue.some((c) => c.id === selected) ? selected : null
  const used = load(game)
  const danger = used / CAPACITY > 0.8

  const place = (bay: number) => {
    if (chosen === null) return
    setGame((g) => plugIn(g, chosen, bay))
    setSelected(null)
    queue.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
  }

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`game ${game.tripped > 0 ? 'is-tripped' : ''}`}
      data-cursor={playing ? undefined : 'Play'}
      role="group"
      aria-label="Load Balancer game"
    >
      <div className="game-head">
        <h3>Load Balancer</h3>
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={smart}
            onChange={(e) => setSmart(e.target.checked)}
          />
          <span aria-hidden="true" />
          Smart mode
        </label>
      </div>
      <p className="game-how">
        <b>How to play:</b> pick a waiting car, then a free charger. Keep the total load at or under{' '}
        {CAPACITY} units.
      </p>

      <div className="game-stats">
        <span>
          Time <b className="tabular">{Math.ceil(game.time)}s</b>
        </span>
        <span>
          Score <b className="tabular">{game.score}</b>
        </span>
        <span>
          Best <b className="tabular">{best ?? '–'}</b>
        </span>
      </div>

      <div className={`capacity ${danger ? 'is-high' : ''}`}>
        <span>
          <Zap size={13} aria-hidden="true" /> Building load
          <b className="tabular">
            {used} / {CAPACITY} units
          </b>
        </span>
        <div aria-hidden="true">
          {Array.from({ length: CAPACITY }, (_, i) => (
            <i key={i} className={i < used ? 'is-on' : ''} />
          ))}
        </div>
      </div>

      <div className="game-board">
        <div className="bays" role="group" aria-label="Chargers">
          {game.bays.map((car, i) => (
            <button
              key={i}
              ref={(el) => {
                bays.current[i] = el
              }}
              type="button"
              className={`bay ${car ? 'is-busy' : chosen !== null ? 'is-open' : ''}`}
              disabled={!playing}
              aria-disabled={Boolean(car) || chosen === null || undefined}
              aria-label={`Charger ${i + 1}: ${car ? `car ${car.id}, ${describe(car)}` : 'free'}`}
              onClick={() => !car && place(i)}
            >
              {car ? (
                <>
                  <CarFront size={20} aria-hidden="true" />
                  <b className="tabular">{Math.floor(car.battery)}%</b>
                  <Battery value={car.battery} />
                </>
              ) : (
                <>
                  <PlugZap size={18} aria-hidden="true" />
                  <small>Free</small>
                </>
              )}
            </button>
          ))}
        </div>

        <div ref={queue} className="queue" role="group" aria-label="Waiting cars">
          {game.queue.map((car) => (
            <button
              key={car.id}
              type="button"
              className={`car ${car.id === chosen ? 'is-on' : ''} ${car.patience < 4 ? 'is-late' : ''}`}
              disabled={!playing}
              aria-pressed={car.id === chosen}
              onClick={() => {
                setSelected(car.id === chosen ? null : car.id)
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || car.id === chosen) return
                // Keyboard: choosing a car moves straight to the first free charger.
                e.preventDefault()
                setSelected(car.id)
                bays.current[game.bays.indexOf(null)]?.focus({ preventScroll: true })
              }}
            >
              <CarFront size={18} aria-hidden="true" />
              <span className="sr-only">Car {car.id}, battery </span>
              <b className="tabular">{car.battery}%</b>
              <small>
                <span className="sr-only">draws </span>
                <Zap size={10} aria-hidden="true" />
                {car.draw}
                <span className="sr-only"> units{car.patience < 4 && ', about to leave'}</span>
              </small>
              <span className="car-wait" aria-hidden="true">
                <i style={{ transform: `scaleX(${car.patience / 14})` }} />
              </span>
            </button>
          ))}
          {!game.queue.length && <span className="queue-empty">No cars waiting</span>}
        </div>

        {!playing && (
          <div className="game-cover">
            {game.phase === 'over' && (
              <div role="status">
                <p className="game-final tabular">{game.score}</p>
                <p>
                  {game.charged} charged, {game.left} left waiting, {game.trips}{' '}
                  {game.trips === 1 ? 'trip' : 'trips'}
                  <br />
                  {assisted
                    ? 'Smart mode helped, so this round does not count as a best score.'
                    : `Best score: ${best ?? game.score}`}
                </p>
              </div>
            )}
            <button type="button" className="btn btn-sand" onClick={start}>
              {game.phase === 'over' ? (
                <RotateCcw size={17} aria-hidden="true" />
              ) : (
                <Play size={17} aria-hidden="true" />
              )}
              {game.phase === 'over' ? 'Play again' : 'Start the round'}
            </button>
          </div>
        )}
        {game.tripped > 0 && (
          <p className="game-trip" aria-hidden="true">
            <TriangleAlert size={18} /> Breaker tripped
          </p>
        )}
      </div>

      <p className="game-idea">This is the idea behind my research: share limited power fairly.</p>
      <p className="sr-only" aria-live="polite">
        {playing ? game.event : ''}
      </p>
    </div>
  )
}
