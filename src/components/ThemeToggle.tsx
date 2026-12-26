import { toggleTheme } from '../lib/theme'
import { useStore } from '../lib/store'

export function ThemeToggle() {
  const dark = useStore((s) => s.theme) === 'dark'
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
    >
      {/* The mask circle slides over the sun to turn it into a moon. State comes from CSS. */}
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="moon-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="toggle-bite" cx="25" cy="3" r="7.5" fill="#000" />
        </mask>
        <circle className="toggle-core" cx="12" cy="12" r="5" mask="url(#moon-mask)" />
        <g className="toggle-rays">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="12" y1="1.8" x2="12" y2="4" transform={`rotate(${i * 45} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  )
}
