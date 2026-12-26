import { MONOGRAM_DOTS, MONOGRAM_H, MONOGRAM_W } from '../../data/monogram'

/** The SD monogram as one path of round dots. Shown before WebGL is ready, and instead of it. */
export function StaticFallback({ hidden }: { hidden: boolean }) {
  return (
    <svg
      className={`hero-static ${hidden ? 'is-off' : ''}`}
      viewBox={`-2 -2 ${MONOGRAM_W + 4} ${MONOGRAM_H + 4}`}
    >
      <path d={MONOGRAM_DOTS} />
    </svg>
  )
}
