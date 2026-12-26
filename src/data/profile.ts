import type { Certification, Education, Project, Role, SkillGroup } from '../types'

export const profile = {
  name: 'Showrav Deb Chowdhury',
  location: 'Edmonton, Alberta, Canada',
  email: 'showravdeb31@gmail.com',
  linkedin: 'https://www.linkedin.com/in/showrav-deb-chowdhury-2334053a1',
  github: 'https://github.com/showrav31',
  githubUser: 'showrav31',
  availability: 'Available full-time from January 2027',
  title: 'Software, AI automation & data — built to stay accurate.',
  roleWords: ['AI automation', 'Data analytics', 'Systems design', 'Software engineering'],
  summary:
    'M.Sc. Information Technology candidate and Alberta Innovates scholarship recipient with experience in software engineering, AI-powered automation and data analytics. I work in Python, SQL, REST APIs and LLM integration (Claude, OpenAI), with hands-on ERP data and system design (ERPNext), ETL pipelines and data-quality testing. I translate business requirements into integrations, dashboards and automated workflows, and I document them carefully so systems stay accurate and maintainable.',
  statement: 'I turn business requirements and raw data into systems people can trust.',
} as const

export const roles: Role[] = [
  {
    id: 'mitacs',
    title: 'Research Assistant',
    company: 'Mitacs Accelerate Program',
    org: 'Concordia University of Edmonton · Mitacs Canada & Swift Charge',
    dates: 'July 2026 – Present',
    status: 'live',
    bullets: [
      'Analyze operational data from an industry EV charging network across three Canadian provinces using Python and statistical methods to produce stakeholder-ready insights.',
      'Deployed an interactive analytics platform with real-time dashboards for charging demand, equipment reliability and revenue to support infrastructure decisions.',
      'Develop machine learning models for energy-consumption and demand forecasting, including next-month predictions and early warnings for potential charger issues, using behavioral analysis and statistical methods.',
    ],
    tags: ['Python', 'Statistics', 'Machine Learning', 'Forecasting', 'Dashboards'],
    panelSummary:
      'Animated illustration of a network operations console: a demand stream, a forecast chart, a charger health grid with early warnings, and an abstract map of three regions. All data is simulated.',
    caption: 'Simulated data. Partner data is confidential.',
  },
  {
    id: 'intellyon',
    title: 'Technical Lead, Digital Operations',
    company: 'Intellyon Inc.',
    org: 'Burnaby, BC · M.Sc. Field Placement',
    dates: 'Aug 2026 – Nov 2026',
    status: 'shipped',
    bullets: [
      'Led technical discovery for a herbal tea import, e-commerce and wholesale business, turning inventory, purchasing, supplier, fulfillment and finance needs into a structured requirements document.',
      'Compared ERP and e-commerce platforms on cost, scalability, integration effort and vendor lock-in. Selected ERPNext for wholesale and back-office operations and Shopify for retail, and presented the recommendation to the business owner.',
      'Designed the ERPNext and Shopify architecture, including API and webhook data flows for products, inventory and orders, and scoped automations for stock alerts, purchasing and operational reporting.',
      'Documented business processes, architecture decisions, access controls and implementation plans to support development and long-term maintenance.',
    ],
    tags: ['ERPNext', 'Shopify', 'REST APIs', 'Webhooks', 'Systems Design', 'Documentation'],
    panelSummary:
      'Animated illustration in three steps: a requirements document being assembled, a platform comparison that recommends ERPNext with Shopify, and an architecture diagram where products, inventory and orders flow between Shopify and ERPNext through an integration layer.',
    caption: 'Illustrative diagram of the design work. Not client data.',
  },
  {
    id: 'appifylab',
    title: 'Software Engineer',
    company: 'Appifylab',
    org: 'Sylhet, Bangladesh',
    dates: 'Nov 2023 – Feb 2025',
    status: 'shipped',
    bullets: [
      'Contributed to software design, API integrations and project planning aligned with client requirements.',
      'Resolved full-stack technical issues to improve release quality and reduce delivery timelines.',
      'Collaborated with design and QA teams; contributed to code reviews and technical documentation.',
    ],
    tags: ['Full-stack', 'REST APIs', 'Code Review', 'Debugging', 'Agile/Scrum'],
    panelSummary:
      'Animated illustration of a release: a code change gets a review comment and a fix, then passes lint, tests, code review, QA and release.',
    caption: 'Illustrative release flow. Sample code, not client code.',
  },
]

export const projects: Project[] = [
  {
    id: 'jobbridge',
    title: 'JobBridge Alberta',
    subtitle: 'AI-Powered Job Matching Platform',
    label: 'Alberta Innovates GSS-funded research project',
    status: 'In progress',
    stack: ['Python', 'NLP', 'GNN', 'LLM', 'ChromaDB'],
    overview:
      'An AI platform that connects job seekers with relevant roles based on skills and experience, and shows them what to learn next.',
    glance: {
      problem: 'Job seekers need relevant roles, and a clear view of the skills they are missing.',
      approach: 'NLP, Graph Neural Networks and vector-based semantic search with ChromaDB.',
      role: 'Built the matching platform, skill-gap analysis, semantic search, and ETL components with functional testing.',
      status: 'In progress. Funded by the Alberta Innovates GSS.',
    },
    built: [
      'An AI-powered job matching platform using NLP and Graph Neural Networks to connect job seekers with relevant roles based on skills and experience.',
      "A skill-gap analysis system that identifies missing competencies and recommends targeted learning pathways, aligned with Alberta's workforce and economic priorities.",
      'Vector-based semantic search using ChromaDB within a distributed server-side pipeline, enabling context-aware job matching across integrated components.',
      'ETL pipeline components and functional testing across integrated system modules to ensure data integrity and output quality.',
    ],
    stages: [
      { name: 'Job postings & résumés', note: 'Raw text comes in from both sides of the match.' },
      { name: 'NLP parsing', note: 'Skills and experience are pulled out of free text.' },
      { name: 'Embeddings', note: 'Text becomes vectors, so similar meaning sits close together.' },
      {
        name: 'ChromaDB vector search',
        note: 'The closest roles are retrieved by meaning, not keywords.',
      },
      {
        name: 'Skill graph (GNN)',
        note: 'A graph neural network relates skills, people and roles.',
      },
      {
        name: 'Match + skill-gap analysis',
        note: 'Each role gets a match, plus the competencies still missing.',
      },
      { name: 'Learning pathway', note: 'Every gap points to something specific to learn next.' },
    ],
    demoTitle: 'Try the matcher',
    demoCaption: 'Illustrative demo of the matching flow. Sample data, not production output.',
  },
  {
    id: 'fraud',
    title: 'Fraud Detection System',
    subtitle: 'End-to-end pipeline with live monitoring',
    label: 'Big Data course project · Concordia University of Edmonton',
    status: 'Completed',
    stack: ['Python', 'Machine Learning', 'ETL', 'Dashboard'],
    overview:
      'An end-to-end pipeline that cleans transaction data, scores each transaction for fraud risk and surfaces suspicious activity on a live dashboard.',
    glance: {
      problem:
        'Suspicious transactions need to surface quickly from a constant stream of normal ones.',
      approach:
        'ETL processing, machine learning classification models and an interactive dashboard.',
      role: 'Built the end-to-end pipeline, from data processing to real-time monitoring.',
      status: 'Completed. Big Data course project.',
    },
    built: [
      'An end-to-end fraud detection pipeline with ETL data processing, machine learning classification models and an interactive visualization dashboard for real-time monitoring.',
    ],
    stages: [
      { name: 'Raw transactions', note: 'Unprocessed records arrive for cleaning.' },
      { name: 'ETL', note: 'Records are extracted, cleaned and loaded in a consistent shape.' },
      { name: 'Feature engineering', note: 'Useful signals are derived from each transaction.' },
      {
        name: 'ML classifier',
        note: 'A classification model scores each transaction for fraud risk.',
      },
      {
        name: 'Monitoring dashboard',
        note: 'Suspicious activity surfaces for review in real time.',
      },
    ],
    demoTitle: 'Live monitor',
    demoCaption: 'Simulated stream for illustration.',
  },
]

export const skillGroups: SkillGroup[] = [
  {
    name: 'AI / ML & Data',
    skills: [
      'LLMs',
      'Claude',
      'OpenAI',
      'LLM Integration',
      'Machine Learning',
      'NLP',
      'RAG',
      'Graph Neural Networks',
      'Pandas',
      'NumPy',
      'PyTorch',
      'Prompt Engineering',
      'ChromaDB',
      'Semantic Search',
    ],
  },
  {
    name: 'Languages',
    skills: ['Python', 'SQL', 'Java', 'C', 'C++', 'PHP', 'HTML', 'CSS', 'Dart', 'TypeScript'],
  },
  {
    name: 'Frameworks & Platforms',
    skills: [
      'ERPNext',
      'MERN Stack',
      'Flutter',
      'AWS',
      'MySQL',
      'PostgreSQL',
      'Firebase',
      'Element-UI',
    ],
  },
  {
    name: 'Core practices',
    skills: [
      'Workflow Automation',
      'API Integration',
      'ETL/ELT',
      'Git',
      'REST APIs',
      'Agile/Scrum',
      'Code Review',
      'Debugging',
      'Technical Documentation',
    ],
  },
  {
    name: 'Tools',
    skills: ['Jira', 'Trello', 'Slack', 'Figma', 'Canva', 'MS Word', 'Excel', 'PowerPoint'],
  },
]

export const education: Education[] = [
  {
    degree: 'M.Sc. Information Technology',
    school: 'Concordia University of Edmonton',
    place: 'Edmonton, AB',
    dates: 'Sept 2025 – Dec 2026',
    notes: [
      'Alberta Innovates Graduate Student Scholarship (2025–2026)',
      'Coursework: Fundamentals of Big Data, Modern Database & Application, Information System Analysis & Design, IT Project Management, Data Communication & Networking',
    ],
  },
  {
    degree: 'B.Sc. Computer Science & Engineering',
    school: 'Leading University',
    place: 'Sylhet, Bangladesh',
    dates: 'Jan 2019 – Dec 2022',
    notes: ['CGPA 3.50 / 4.00'],
  },
]

export const award = {
  title: 'Alberta Innovates Graduate Student Scholarship (GSS)',
  org: 'Concordia University of Edmonton',
  dates: 'Jan 2026 – Aug 2026',
  text: 'Awarded for outstanding academic excellence and research potential in technology and innovation within Alberta.',
} as const

export const certifications: Certification[] = [
  {
    title: 'Building with the Claude API',
    org: 'Anthropic Academy (with University College Cork & Ringling College)',
    status: 'In progress',
    done: false,
    text: 'Designing and building AI-powered applications with the Claude API: prompt engineering, API integration and real-world intelligent workflows.',
  },
  {
    title: 'AI Fluency for Students',
    org: 'Anthropic Academy (with University College Cork & Ringling College)',
    status: 'Completed 2026',
    done: true,
    text: 'Responsible AI collaboration, the 4D AI Fluency Framework, prompt design and evaluating AI outputs.',
  },
]
