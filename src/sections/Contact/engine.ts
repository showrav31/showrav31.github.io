/** Load Balancer rules. Pure state and steps, so the game can be tested without a browser. */
export const ROUND = 45
export const CAPACITY = 12
export const CHARGERS = 6
const QUEUE_MAX = 5
const PATIENCE = 14
const PAUSE = 2

export interface Car {
  id: number
  battery: number
  /** Power units drawn while charging. */
  draw: number
  /** Seconds left before a waiting car leaves. */
  patience: number
}

export interface Game {
  phase: 'idle' | 'playing' | 'over'
  time: number
  score: number
  queue: Car[]
  bays: (Car | null)[]
  /** Seconds left while the breaker is open. */
  tripped: number
  trips: number
  charged: number
  left: number
  nextCar: number
  nextId: number
  /** Order in which bays were filled. The last one is dropped when the breaker trips. */
  order: number[]
  event: string
}

type Random = () => number

const makeCar = (id: number, random: Random): Car => ({
  id,
  battery: 20 + Math.round(random() * 45),
  draw: 2 + Math.floor(random() * 3),
  patience: PATIENCE,
})

export function newGame(phase: Game['phase'] = 'idle', random: Random = Math.random): Game {
  return {
    phase,
    time: ROUND,
    score: 0,
    queue: [0, 1, 2].map((i) => makeCar(i + 1, random)),
    bays: Array.from({ length: CHARGERS }, () => null),
    tripped: 0,
    trips: 0,
    charged: 0,
    left: 0,
    nextCar: 2,
    nextId: 4,
    order: [],
    event: '',
  }
}

export const load = (g: Game) => g.bays.reduce((sum, car) => sum + (car?.draw ?? 0), 0)

export function plugIn(g: Game, carId: number, bay: number): Game {
  const car = g.queue.find((c) => c.id === carId)
  if (g.phase !== 'playing' || g.tripped > 0 || !car || g.bays[bay]) return g
  const next: Game = {
    ...g,
    queue: g.queue.filter((c) => c.id !== carId),
    bays: g.bays.map((b, i) => (i === bay ? car : b)),
    order: [...g.order, bay],
    event: `Car ${carId} is charging at charger ${bay + 1}.`,
  }
  if (load(next) <= CAPACITY) return next
  // Over the limit: the breaker trips and the car that caused it goes back to the queue.
  return {
    ...next,
    queue: [{ ...car, patience: Math.max(car.patience, 5) }, ...next.queue],
    bays: g.bays,
    order: g.order,
    score: g.score - 3,
    trips: g.trips + 1,
    tripped: PAUSE,
    event: 'Breaker tripped. Minus 3 points. Chargers pause for 2 seconds.',
  }
}

export function step(g: Game, dt: number, random: Random = Math.random): Game {
  if (g.phase !== 'playing') return g
  const time = Math.max(0, g.time - dt)
  let { score, charged, left, nextCar, nextId, order, event } = g
  const tripped = Math.max(0, g.tripped - dt)

  const bays = g.bays.map((car, i) => {
    if (!car || g.tripped > 0) return car
    const battery = car.battery + car.draw * 3.6 * dt
    if (battery < 100) return { ...car, battery }
    score += 1
    charged += 1
    order = order.filter((b) => b !== i)
    event = `Car ${car.id} is fully charged. Plus 1 point.`
    return null
  })

  const queue: Car[] = []
  for (const car of g.queue) {
    const patience = car.patience - dt
    if (patience > 0) queue.push({ ...car, patience })
    else {
      score -= 1
      left += 1
      event = `Car ${car.id} waited too long and left. Minus 1 point.`
    }
  }

  nextCar -= dt
  if (nextCar <= 0) {
    if (queue.length < QUEUE_MAX) queue.push(makeCar(nextId++, random))
    nextCar = 2 + random() * 1.4
  }

  return {
    ...g,
    phase: time === 0 ? 'over' : 'playing',
    time,
    score,
    queue,
    bays,
    tripped,
    charged,
    left,
    nextCar,
    nextId,
    order,
    event,
  }
}

/** Smart mode: serve the car that will leave first, as long as it fits under the limit. */
export function smartMove(g: Game): { carId: number; bay: number } | null {
  if (g.phase !== 'playing' || g.tripped > 0) return null
  const bay = g.bays.indexOf(null)
  if (bay < 0) return null
  const room = CAPACITY - load(g)
  const car = g.queue.filter((c) => c.draw <= room).sort((a, b) => a.patience - b.patience)[0]
  return car ? { carId: car.id, bay } : null
}
