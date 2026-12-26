import { projects, profile, roles, skillGroups } from '../../data/profile'
import { burst } from '../../lib/confetti'
import { scrollToTarget } from '../../lib/lenis'
import { getState, setState } from '../../lib/store'
import { setTheme } from '../../lib/theme'
import { openCase } from '../../sections/Projects/useCaseRoute'

export interface Result {
  lines: string[]
  clear?: boolean
  /** Runs after the terminal has closed and the page can scroll again. */
  exit?: () => void
}

const say = (...lines: string[]): Result => ({ lines })
const leave = (line: string, exit: () => void = () => {}): Result => ({ lines: [line], exit })

const help: [string, string][] = [
  ['whoami', 'name, location, one-line summary'],
  ['experience', 'roles with dates'],
  ['projects', 'projects (open jobbridge, open fraud)'],
  ['skills', 'grouped skills'],
  ['contact', 'email and links'],
  ['theme', 'theme dark or theme light'],
  ['game', 'play Load Balancer'],
  ['sudo hire-deb', 'try it'],
  ['clear', 'clear the screen'],
  ['exit', 'close the terminal'],
]

export const completions = [
  'help',
  'whoami',
  'experience',
  'projects',
  'open jobbridge',
  'open fraud',
  'skills',
  'contact',
  'theme dark',
  'theme light',
  'game',
  'sudo hire-deb',
  'clear',
  'exit',
]

export function run(input: string): Result {
  const line = input.trim().replace(/\s+/g, ' ').toLowerCase()
  switch (line) {
    case '':
      return say()
    case 'help':
      return say(...help.map(([name, text]) => `${name.padEnd(15)}${text}`))
    case 'whoami':
      return say(profile.name, profile.location, profile.title)
    case 'experience':
      return say(...roles.flatMap((r) => [`${r.dates}`, `  ${r.title}, ${r.company}`]))
    case 'projects':
      return say(
        ...projects.map((p) => `${p.id.padEnd(12)}${p.title} (${p.status.toLowerCase()})`),
        "Type 'open jobbridge' or 'open fraud'.",
      )
    case 'open jobbridge':
      return leave('Opening JobBridge Alberta...', () => openCase('jobbridge'))
    case 'open fraud':
      return leave('Opening Fraud Detection System...', () => openCase('fraud'))
    case 'skills':
      return say(...skillGroups.flatMap((g) => [`${g.name}:`, `  ${g.skills.join(', ')}`]))
    case 'contact':
      return say(profile.email, profile.linkedin, profile.github)
    case 'theme dark':
    case 'theme light':
      setTheme(line === 'theme dark' ? 'dark' : 'light')
      return say(`Theme set to ${line.slice(6)}.`)
    case 'theme':
      return say(`Current theme: ${getState().theme}. Use 'theme dark' or 'theme light'.`)
    case 'game':
      return leave('Starting Load Balancer...', () => {
        scrollToTarget('game')
        setState({ gameStarts: getState().gameStarts + 1 })
      })
    case 'sudo hire-deb':
      void burst()
      return say(`Permission granted. Email: ${profile.email}`)
    case 'clear':
      return { lines: [], clear: true }
    case 'exit':
      return leave('Goodbye.')
    default:
      return say(`Command not found: ${line}. Type 'help' for the list.`)
  }
}
