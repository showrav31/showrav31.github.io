import { profile } from '../data/profile'

export interface Repo {
  name: string
  description: string | null
  language: string | null
  stars: number
  pushedAt: string
  url: string
}

const KEY = 'gh-repos-v1'
const HOUR = 3_600_000

interface ApiRepo {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  pushed_at: string
  html_url: string
  fork: boolean
}

export async function fetchRepos(signal: AbortSignal): Promise<Repo[]> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as {
      at: number
      repos: Repo[]
    } | null
    if (cached && Date.now() - cached.at < HOUR) return cached.repos
  } catch {
    /* no cache available */
  }
  const res = await fetch(
    `https://api.github.com/users/${profile.githubUser}/repos?sort=pushed&per_page=6`,
    { signal, headers: { Accept: 'application/vnd.github+json' } },
  )
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}`)
  const data = (await res.json()) as ApiRepo[]
  const repos = data
    .filter((r) => !r.fork)
    .map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
      url: r.html_url,
    }))
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), repos }))
  } catch {
    /* storage is optional */
  }
  return repos
}

export function ago(iso: string, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000))
  const units: [string, number][] = [
    ['year', 525_600],
    ['month', 43_200],
    ['day', 1_440],
    ['hour', 60],
    ['minute', 1],
  ]
  for (const [unit, size] of units) {
    const n = Math.floor(minutes / size)
    if (n >= 1) return `updated ${n} ${unit}${n > 1 ? 's' : ''} ago`
  }
  return 'updated just now'
}
