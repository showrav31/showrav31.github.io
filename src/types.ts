export type RoleId = 'mitacs' | 'intellyon' | 'appifylab'
export type ProjectId = 'jobbridge' | 'fraud'

export interface Role {
  id: RoleId
  title: string
  company: string
  org: string
  dates: string
  status: 'live' | 'shipped'
  bullets: string[]
  tags: string[]
  panelSummary: string
  caption: string
}

export interface Stage {
  name: string
  note: string
}

export interface Project {
  id: ProjectId
  title: string
  subtitle: string
  label: string
  status: 'In progress' | 'Completed'
  stack: string[]
  overview: string
  glance: { problem: string; approach: string; role: string; status: string }
  built: string[]
  stages: Stage[]
  demoTitle: string
  demoCaption: string
}

export interface SkillGroup {
  name: string
  skills: string[]
}

export interface Education {
  degree: string
  school: string
  place: string
  dates: string
  notes: string[]
}

export interface Certification {
  title: string
  org: string
  status: string
  done: boolean
  text: string
}
