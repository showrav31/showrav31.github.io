import { useCallback, useSyncExternalStore } from 'react'

export const REDUCED = '(prefers-reduced-motion: reduce)'

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED).matches

/** False during prerender and hydration, then the real value. */
export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const useReducedMotion = () => useMedia(REDUCED)
