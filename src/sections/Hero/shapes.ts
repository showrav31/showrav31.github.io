import { MONOGRAM_H, MONOGRAM_PATH, MONOGRAM_W } from '../../data/monogram'

/** Shapes are drawn on a square canvas and sampled into points in a -1..1 box. */
const SIZE = 440
type Draw = (c: CanvasRenderingContext2D) => void
type Layer = { weight: number; draw: Draw; depth: number }

function pixels(draw: Draw): number[] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = c.strokeStyle = '#000'
  c.lineCap = c.lineJoin = 'round'
  c.save()
  // Shapes are written in a 0..100 box.
  c.scale(SIZE / 100, SIZE / 100)
  draw(c)
  c.restore()
  const { data } = c.getImageData(0, 0, SIZE, SIZE)
  const out: number[] = []
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) out.push((i - 3) / 4)
  return out
}

function sample(layers: Layer[], count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const total = layers.reduce((s, l) => s + l.weight, 0)
  let n = 0
  layers.forEach((layer, li) => {
    const px = pixels(layer.draw)
    const end =
      li === layers.length - 1
        ? count
        : Math.min(count, n + Math.round((count * layer.weight) / total))
    for (; n < end; n++) {
      const p = px[Math.floor(Math.random() * px.length)]
      out[n * 3] = (((p % SIZE) + Math.random()) / SIZE) * 2 - 1
      out[n * 3 + 1] = 1 - ((Math.floor(p / SIZE) + Math.random()) / SIZE) * 2
      out[n * 3 + 2] = (Math.random() - 0.5) * layer.depth
    }
  })
  // Shuffle so neighbours in one shape scatter across the next one.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    for (let k = 0; k < 3; k++) {
      const t = out[i * 3 + k]
      out[i * 3 + k] = out[j * 3 + k]
      out[j * 3 + k] = t
    }
  }
  return out
}

const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
const line = (c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.stroke()
}

const monogram: Layer[] = [
  {
    weight: 1,
    depth: 0.18,
    draw: (c) => {
      c.translate(0, (100 - MONOGRAM_H) / 2)
      c.scale(100 / MONOGRAM_W, 100 / MONOGRAM_W)
      c.fill(new Path2D(MONOGRAM_PATH))
    },
  },
]

const net = [3, 5, 5, 3].map((n, layer) =>
  Array.from({ length: n }, (_, i) => ({ x: 8 + layer * 28, y: 50 + (i - (n - 1) / 2) * 20 })),
)
const network: Layer[] = [
  { weight: 5, depth: 0.22, draw: (c) => net.flat().forEach((p) => dot(c, p.x, p.y, 4.6)) },
  {
    weight: 6,
    depth: 0.05,
    draw: (c) => {
      c.lineWidth = 0.5
      for (let l = 0; l < net.length - 1; l++)
        for (const a of net[l]) for (const b of net[l + 1]) line(c, a.x, a.y, b.x, b.y)
    },
  },
]

const bolt = (c: CanvasRenderingContext2D) => {
  c.beginPath()
  ;[
    [41, 42],
    [27, 62],
    [36, 62],
    [32, 80],
    [48, 57],
    [38.5, 57],
  ].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
}
const charger: Layer[] = [
  {
    weight: 7,
    depth: 0.24,
    draw: (c) => {
      c.beginPath()
      c.roundRect(14, 6, 46, 84, 7)
      c.fill()
      c.fillRect(8, 90, 58, 5)
      c.globalCompositeOperation = 'destination-out'
      c.beginPath()
      c.roundRect(21, 13, 32, 19, 3)
      c.fill()
      c.lineWidth = 5
      bolt(c)
      c.stroke()
      c.fill()
    },
  },
  {
    weight: 3,
    depth: 0.3,
    draw: (c) => {
      bolt(c)
      c.fill()
    },
  },
  {
    weight: 2,
    depth: 0.12,
    draw: (c) => {
      c.lineWidth = 3.4
      c.beginPath()
      c.moveTo(60, 60)
      c.bezierCurveTo(74, 60, 70, 84, 80, 84)
      c.bezierCurveTo(91, 84, 87, 62, 87, 48)
      c.stroke()
      c.beginPath()
      c.roundRect(80, 32, 14, 17, 3)
      c.fill()
      c.fillRect(82.5, 24, 3, 9)
      c.fillRect(88.5, 24, 3, 9)
    },
  },
]

const org = {
  root: [50, 13],
  mid: [
    [18, 47],
    [50, 47],
    [82, 47],
  ],
  leaf: [
    [8, 83],
    [29, 83],
    [50, 83],
    [71, 83],
    [92, 83],
  ],
}
const orgLinks = [
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
]
const graph: Layer[] = [
  {
    weight: 6,
    depth: 0.24,
    draw: (c) => {
      c.beginPath()
      c.roundRect(org.root[0] - 13, org.root[1] - 7, 26, 14, 4)
      org.mid.forEach(([x, y]) => c.roundRect(x - 10, y - 6, 20, 12, 3.5))
      c.fill()
      org.leaf.forEach(([x, y]) => dot(c, x, y, 5.6))
    },
  },
  {
    weight: 3,
    depth: 0.05,
    draw: (c) => {
      c.lineWidth = 0.9
      org.mid.forEach(([x, y]) => line(c, org.root[0], org.root[1] + 7, x, y - 6))
      orgLinks.forEach(([m, l]) =>
        line(c, org.mid[m][0], org.mid[m][1] + 6, org.leaf[l][0], org.leaf[l][1] - 5),
      )
      line(c, 28, 47, 40, 47)
      line(c, 60, 47, 72, 47)
    },
  },
]

const heart: Layer[] = [
  {
    weight: 1,
    depth: 0.3,
    draw: (c) => {
      c.beginPath()
      c.moveTo(50, 90)
      c.bezierCurveTo(-18, 46, 18, -8, 50, 24)
      c.bezierCurveTo(82, -8, 118, 46, 50, 90)
      c.fill()
    },
  },
]

export const buildShapes = (count: number) => ({
  monogram: sample(monogram, count),
  network: sample(network, count),
  charger: sample(charger, count),
  graph: sample(graph, count),
  heart: sample(heart, count),
})
