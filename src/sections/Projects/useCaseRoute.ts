import { useEffect } from 'react'
import { projects } from '../../data/profile'
import { getState, setState } from '../../lib/store'
import type { ProjectId } from '../../types'

const PREFIX = '#case-'
const fromHash = (): ProjectId | null =>
  projects.find((p) => `${PREFIX}${p.id}` === location.hash)?.id ?? null

/** True when this visit added the history entry, so closing can simply go back. */
let pushed = false

export function openCase(id: ProjectId) {
  if (getState().caseId) history.replaceState(null, '', PREFIX + id)
  else {
    history.pushState(null, '', PREFIX + id)
    pushed = true
  }
  setState({ caseId: id })
}

export function closeCase() {
  if (pushed) history.back()
  else {
    history.replaceState(null, '', location.pathname)
    setState({ caseId: null })
  }
}

/** Keeps the open case study in step with the URL, including deep links and the back button. */
export function useCaseRoute() {
  useEffect(() => {
    const sync = () => {
      const id = fromHash()
      if (!id) pushed = false
      if (id !== getState().caseId) setState({ caseId: id })
    }
    sync()
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])
}
