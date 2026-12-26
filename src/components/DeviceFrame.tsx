import type { ReactNode } from 'react'

interface Props {
  title: string
  right?: ReactNode
  /** Real controls that stay available to keyboard and screen readers. */
  controls?: ReactNode
  caption: string
  /** Text alternative. The drawing itself is hidden from assistive technology. */
  summary: string
  children: ReactNode
}

export function DeviceFrame({ title, right, controls, caption, summary, children }: Props) {
  return (
    <figure className="device">
      <div className="device-bar" aria-hidden="true">
        <span className="device-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="device-title">{title}</span>
        <span className="device-right">{right}</span>
      </div>
      <p className="sr-only">{summary}</p>
      {controls}
      <div className="device-body" aria-hidden="true">
        {children}
      </div>
      <figcaption className="device-caption">{caption}</figcaption>
    </figure>
  )
}
