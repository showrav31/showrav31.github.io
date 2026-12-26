import { useSyncExternalStore } from 'react'
import type { ProjectId } from '../types'

export type Theme = 'light' | 'dark'

interface State {
  theme: Theme
  caseId: ProjectId | null
  terminalOpen: boolean
  toast: { id: number; text: string } | null
  /** Bumped by the Konami code. The hero listens for changes. */
  hearts: number
  /** Bumped by the terminal `game` command. The game listens for changes. */
  gameStarts: number
}

let state: State = {
  theme: 'light',
  caseId: null,
  terminalOpen: false,
  toast: null,
  hearts: 0,
  gameStarts: 0,
}
const initial = state
const listeners = new Set<() => void>()

export const getState = () => state

export function setState(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(initial),
  )
}

let toastTimer = 0
export function showToast(text: string) {
  setState({ toast: { id: Date.now(), text } })
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => setState({ toast: null }), 2600)
}
