import { motion } from 'motion/react'
import { StatusPill } from '../../components/StatusPill'
import type { Role } from '../../types'

export function RoleHead({ role, as: Tag = 'span' }: { role: Role; as?: 'span' | 'h3' }) {
  return (
    <span className="role-head">
      <span className="role-top">
        <span className="mono role-dates">{role.dates}</span>
        <StatusPill
          live={role.status === 'live'}
          label={role.status === 'live' ? 'Live' : 'Shipped'}
        />
      </span>
      <Tag className="role-title">
        {role.title} <span className="role-company">{role.company}</span>
      </Tag>
      <span className="role-org">{role.org}</span>
    </span>
  )
}

export function RoleDetails({ role, stagger = false }: { role: Role; stagger?: boolean }) {
  return (
    <div className="role-details">
      <ul className="bullets">
        {role.bullets.map((b, i) => (
          <motion.li
            key={i}
            initial={stagger ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {b}
          </motion.li>
        ))}
      </ul>
      <ul className="tags" aria-label="Skills used">
        {role.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}
