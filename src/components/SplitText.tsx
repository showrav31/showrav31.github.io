import { Fragment, type ReactNode } from 'react'

interface Props {
  as?: 'h1' | 'h2' | 'h3' | 'p'
  id?: string
  className?: string
  /** Plain text. Wrap one word or phrase in *asterisks* to set it in italics. */
  children: string
  after?: ReactNode
}

/** Headline that mask-reveals word by word. Words are real text in the HTML; CSS handles motion. */
export function SplitText({ as: Tag = 'h2', id, className = '', children, after }: Props) {
  let index = 0
  const parts = children.split('*')
  return (
    <Tag id={id} className={`split ${className}`} data-reveal="split">
      {parts.map((part, p) => {
        const words = part.split(' ').filter(Boolean)
        const content = words.map((word, w) => (
          <Fragment key={w}>
            <span className="split-mask">
              <span className="split-word" style={{ '--i': index++ } as React.CSSProperties}>
                {word}
              </span>
            </span>
            {w < words.length - 1 && ' '}
          </Fragment>
        ))
        const lead = p > 0 && part.startsWith(' ') ? ' ' : ''
        const tail = p < parts.length - 1 && part.endsWith(' ') ? ' ' : ''
        return (
          <Fragment key={p}>
            {lead}
            {p % 2 ? <em>{content}</em> : content}
            {tail}
          </Fragment>
        )
      })}
      {after}
    </Tag>
  )
}
