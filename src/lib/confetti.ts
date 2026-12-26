import { prefersReduced } from './media'

export const BRAND = ['#CAB5A7', '#0F4454', '#E4D4C8', '#2F7D62']

export async function burst() {
  if (prefersReduced()) return
  const { default: confetti } = await import('canvas-confetti')
  confetti({ particleCount: 140, spread: 90, origin: { y: 0.7 }, colors: BRAND, zIndex: 200 })
}
