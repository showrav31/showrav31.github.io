import type { ProjectId, RoleId } from '../types'

export type SkillUse =
  | { kind: 'role'; id: RoleId; label: string }
  | { kind: 'project'; id: ProjectId; label: string }
  | { kind: 'cert'; label: string }

const mitacs: SkillUse = { kind: 'role', id: 'mitacs', label: 'Mitacs research' }
const intellyon: SkillUse = { kind: 'role', id: 'intellyon', label: 'Intellyon' }
const appify: SkillUse = { kind: 'role', id: 'appifylab', label: 'Appifylab' }
const jobbridge: SkillUse = { kind: 'project', id: 'jobbridge', label: 'JobBridge Alberta' }
const fraud: SkillUse = { kind: 'project', id: 'fraud', label: 'Fraud Detection System' }
const claudeCert: SkillUse = { kind: 'cert', label: 'Building with the Claude API' }

/** Only links the profile content itself supports. Everything else is shown as general toolkit. */
export const skillsMap: Record<string, SkillUse[]> = {
  Python: [mitacs, jobbridge, fraud],
  'Machine Learning': [mitacs, fraud],
  NLP: [jobbridge],
  'Graph Neural Networks': [jobbridge],
  LLMs: [jobbridge],
  ChromaDB: [jobbridge],
  'Semantic Search': [jobbridge],
  'ETL/ELT': [jobbridge, fraud],
  Claude: [claudeCert],
  'Prompt Engineering': [claudeCert],
  ERPNext: [intellyon],
  'REST APIs': [intellyon, appify],
  'API Integration': [intellyon, appify, claudeCert],
  'Workflow Automation': [intellyon],
  'Technical Documentation': [intellyon, appify],
  'Code Review': [appify],
  Debugging: [appify],
  'Agile/Scrum': [appify],
}
