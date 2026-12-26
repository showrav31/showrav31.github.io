import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, FolderGit2, Star } from 'lucide-react'
import { SplitText } from '../components/SplitText'
import { profile } from '../data/profile'
import { ago, fetchRepos, type Repo } from '../lib/github'
import { useInView } from '../lib/useInView'

export function GitHubLive() {
  const ref = useRef<HTMLElement>(null)
  const near = useInView(ref, '600px 0px', true)
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!near) return
    const abort = new AbortController()
    fetchRepos(abort.signal)
      .then((r) => (r.length ? setRepos(r) : setFailed(true)))
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true)
      })
    return () => abort.abort()
  }, [near])

  return (
    <section ref={ref} id="github" className="section gh" aria-labelledby="gh-title">
      <div className="wrap">
        <div className="section-head">
          <SplitText id="gh-title" after={<i className="pulse gh-pulse" aria-hidden="true" />}>
            Live from *GitHub*
          </SplitText>
          <a className="text-link" href={profile.github} target="_blank" rel="noopener noreferrer">
            github.com/{profile.githubUser} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        {failed ? (
          <a
            className="gh-fallback"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FolderGit2 size={28} aria-hidden="true" />
            <span>
              <b>View my GitHub</b>
              The live list is not available right now. Everything public is on my profile.
            </span>
            <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        ) : (
          <ul className="gh-grid" aria-busy={!repos}>
            {repos
              ? repos.map((r, i) => (
                  <li key={r.name} data-reveal style={{ '--i': i } as React.CSSProperties}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer">
                      <h3>{r.name}</h3>
                      <p>{r.description ?? 'No description yet.'}</p>
                      <span className="gh-meta">
                        {r.language && (
                          <span>
                            <i aria-hidden="true" /> {r.language}
                          </span>
                        )}
                        <span>
                          <Star size={13} aria-hidden="true" /> {r.stars}
                          <span className="sr-only"> stars</span>
                        </span>
                        <span>{ago(r.pushedAt)}</span>
                      </span>
                    </a>
                  </li>
                ))
              : [0, 1, 2].map((i) => <li key={i} className="gh-skeleton" aria-hidden="true" />)}
          </ul>
        )}
      </div>
    </section>
  )
}
