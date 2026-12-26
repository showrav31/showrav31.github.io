import { Check } from 'lucide-react'

export function StatusPill({ live, label }: { live: boolean; label: string }) {
  return (
    <span className={`status ${live ? 'status-live' : ''}`}>
      {live ? <i className="pulse" aria-hidden="true" /> : <Check size={12} aria-hidden="true" />}
      {label}
    </span>
  )
}
