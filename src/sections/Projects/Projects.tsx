import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { SplitText } from '../../components/SplitText'
import { projects } from '../../data/profile'
import { useStore } from '../../lib/store'
import { ProjectCard } from './ProjectCard'
import { useCaseRoute } from './useCaseRoute'

const CaseStudy = lazy(() => import('./CaseStudy'))

export function Projects() {
  const caseId = useStore((s) => s.caseId)
  useCaseRoute()
  // Kept out of the prerendered page: a deep link would update the boundary while it hydrates.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const open = projects.find((p) => p.id === caseId)
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <SplitText id="projects-title">Case *files*</SplitText>
          <p data-reveal>
            Two projects. Open one to see how it works, step through the system and try a small
            demo.
          </p>
        </div>
        <div className="project-grid">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </div>
      {mounted && (
        <Suspense fallback={null}>
          <AnimatePresence>{open && <CaseStudy key="case" project={open} />}</AnimatePresence>
        </Suspense>
      )}
    </section>
  )
}
