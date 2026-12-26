import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useStore } from '../lib/store'

export function Toast() {
  const toast = useStore((s) => s.toast)
  return (
    <div className="toast-region" role="status">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Check size={16} aria-hidden="true" />
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
