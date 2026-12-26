import { ArrowUp, Terminal as TerminalIcon } from 'lucide-react'
import { MagneticButton } from '../components/MagneticButton'
import { scrollToTarget } from '../lib/lenis'
import { setState } from '../lib/store'
import { useEdmontonTime } from '../lib/time'

export function Footer() {
  const time = useEdmontonTime()
  return (
    <footer className="footer">
      <div className="wrap">
        <p className="wordmark" aria-hidden="true">
          {[...'SHOWRAV'].map((c, i) => (
            <span key={i}>{c}</span>
          ))}{' '}
          {[...'DEB'].map((c, i) => (
            <span key={i} className="is-alt">
              {c}
            </span>
          ))}
        </p>
        <div className="footer-row">
          <p>
            © 2026 Showrav Deb Chowdhury
            <br />
            Built with React, Three.js &amp; GSAP
          </p>
          <p className="footer-time">
            Edmonton, Alberta
            <br />
            <span className="mono tabular">{time || '–'}</span>
          </p>
          <p className="footer-term">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open the terminal"
              onClick={() => setState({ terminalOpen: true })}
            >
              <TerminalIcon size={18} aria-hidden="true" />
            </button>
            <span>
              Press <kbd>~</kbd> to open the terminal
            </span>
          </p>
          <MagneticButton variant="outline" onClick={() => scrollToTarget(0)}>
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>
    </footer>
  )
}
