/** Hand-written sample data. Scores are illustrative similarity values, not model output. */
export interface Requirement {
  need: string
  learn: string
  /** Closest skill and similarity, one entry per candidate in the same order. */
  closest: [skill: string, score: number][]
}

export const candidates = [
  {
    name: 'Candidate A',
    note: 'Analytics background',
    skills: ['SQL', 'Excel', 'Power BI', 'Statistics', 'Python basics', 'Reporting'],
  },
  {
    name: 'Candidate B',
    note: 'Software background',
    skills: ['Python', 'PyTorch', 'REST APIs', 'Git', 'Docker', 'Unit testing'],
  },
]

export const jobs: { title: string; place: string; requirements: Requirement[] }[] = [
  {
    title: 'Data Analyst',
    place: 'Calgary',
    requirements: [
      {
        need: 'SQL queries',
        learn: 'Practise joins, window functions and query tuning',
        closest: [
          ['SQL', 0.97],
          ['REST APIs', 0.41],
        ],
      },
      {
        need: 'Dashboards',
        learn: 'Build one dashboard end to end from a public dataset',
        closest: [
          ['Power BI', 0.93],
          ['Python', 0.38],
        ],
      },
      {
        need: 'Statistical analysis',
        learn: 'Work through hypothesis testing and regression',
        closest: [
          ['Statistics', 0.95],
          ['PyTorch', 0.62],
        ],
      },
      {
        need: 'Python scripting',
        learn: 'Move from notebooks to small, tested scripts',
        closest: [
          ['Python basics', 0.72],
          ['Python', 0.98],
        ],
      },
      {
        need: 'Stakeholder reporting',
        learn: 'Write one-page summaries for a non-technical reader',
        closest: [
          ['Reporting', 0.9],
          ['Unit testing', 0.22],
        ],
      },
    ],
  },
  {
    title: 'ML Engineer Co-op',
    place: 'Edmonton',
    requirements: [
      {
        need: 'Python development',
        learn: 'Move from notebooks to small, tested packages',
        closest: [
          ['Python basics', 0.7],
          ['Python', 0.98],
        ],
      },
      {
        need: 'Deep learning',
        learn: 'Train and evaluate a small model in PyTorch',
        closest: [
          ['Statistics', 0.44],
          ['PyTorch', 0.94],
        ],
      },
      {
        need: 'Model deployment',
        learn: 'Serve a model behind an API and monitor it',
        closest: [
          ['Reporting', 0.18],
          ['Docker', 0.76],
        ],
      },
      {
        need: 'Version control',
        learn: 'Use Git branches and pull requests on a shared project',
        closest: [
          ['Excel', 0.12],
          ['Git', 0.96],
        ],
      },
      {
        need: 'Data pipelines',
        learn: 'Build a small ETL job with validation checks',
        closest: [
          ['SQL', 0.68],
          ['Python', 0.66],
        ],
      },
    ],
  },
  {
    title: 'IT Business Analyst',
    place: 'Edmonton',
    requirements: [
      {
        need: 'Requirements gathering',
        learn: 'Practise interviews and write user stories',
        closest: [
          ['Reporting', 0.58],
          ['Unit testing', 0.31],
        ],
      },
      {
        need: 'Process mapping',
        learn: 'Map one real process with BPMN',
        closest: [
          ['Excel', 0.42],
          ['Git', 0.2],
        ],
      },
      {
        need: 'Data analysis',
        learn: 'Answer three business questions with SQL',
        closest: [
          ['SQL', 0.89],
          ['Python', 0.71],
        ],
      },
      {
        need: 'System integration',
        learn: 'Learn how REST APIs and webhooks connect systems',
        closest: [
          ['Power BI', 0.36],
          ['REST APIs', 0.92],
        ],
      },
      {
        need: 'Documentation',
        learn: 'Write a short system guide and have someone use it',
        closest: [
          ['Reporting', 0.84],
          ['Unit testing', 0.45],
        ],
      },
    ],
  },
]

export type Grade = 'Match' | 'Partial' | 'Gap'

export const grade = (score: number): Grade =>
  score >= 0.8 ? 'Match' : score >= 0.55 ? 'Partial' : 'Gap'
