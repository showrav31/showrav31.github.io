import { profile } from '../data/profile'
import { getState, setState, showToast } from './store'
import { scrollToTarget } from './lenis'

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export function initDelights() {
  const title = document.title
  let step = 0

  const onVisibility = () => {
    document.title = document.hidden ? 'Come back soon' : title
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if ((e.key === '~' || e.key === '`') && !isTyping(e.target) && !getState().terminalOpen) {
      e.preventDefault()
      setState({ terminalOpen: true })
      return
    }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    step = key === KONAMI[step] ? step + 1 : key === KONAMI[0] ? 1 : 0
    if (step === KONAMI.length) {
      step = 0
      scrollToTarget(0)
      setState({ hearts: getState().hearts + 1 })
      showToast('You know the code')
    }
  }

  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('keydown', onKey)
  console.log(
    `%cHi, fellow developer.%c\nLet's talk: ${profile.email}`,
    'font: 700 22px Georgia, serif; color: #0F4454; background: #CAB5A7; padding: 6px 12px; border-radius: 6px',
    'font: 13px monospace; line-height: 2',
  )
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener('keydown', onKey)
  }
}
