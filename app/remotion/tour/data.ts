export const SKILLS = ['Python', 'FastAPI', 'Next.js', 'TypeScript', 'PostgreSQL', 'Docker', 'RAG', 'LangChain', 'Whisper', 'ChromaDB']

export const BOARDS = [
  { id: 'linkedin',  name: 'LinkedIn',      initial: 'Li', count: 198 },
  { id: 'indeed',    name: 'Indeed',        initial: 'In', count: 134 },
  { id: 'wttj',      name: 'WTTJ',          initial: 'Wj', count: 87 },
  { id: 'wellfound', name: 'Wellfound',     initial: 'Wf', count: 72 },
  { id: 'remoteok',  name: 'RemoteOK',      initial: 'Ro', count: 96 },
  { id: 'otta',      name: 'Otta',          initial: 'Ot', count: 143 },
  { id: 'glassdoor', name: 'Glassdoor',     initial: 'Gd', count: 63 },
  { id: 'co',        name: 'Company sites', initial: 'Co', count: 54 },
]

export const JOBS = [
  { id: 0, company: 'Northbeam',   role: 'AI Engineer',              location: 'Remote (EU)',    salary: '€52–62k', score: 94 },
  { id: 1, company: 'Kelvin Labs', role: 'Full-stack Engineer',      location: 'Tunis / Hybrid', salary: '€38–46k', score: 88 },
  { id: 2, company: 'Parcelwise',  role: 'Backend Engineer (Python)', location: 'Remote',        salary: '€45–55k', score: 76 },
  { id: 3, company: 'Orbitly',     role: 'Junior ML Engineer',       location: 'Paris',          salary: '€42–48k', score: 61 },
]

export const COMPANY = {
  name: 'Northbeam',
  desc: 'AI infrastructure · 80–120 people · Series B',
  salary: { min: 48000, max: 62000, you: 55000 },
  stack: ['Python', 'FastAPI', 'PostgreSQL', 'Kubernetes', 'React'],
  matchStack: ['Python', 'FastAPI', 'PostgreSQL', 'React'],
  hiringDelta: '+3 roles this month',
  interview: ['Screen', 'Tech', 'System design', 'Team'],
  summary: 'Fast-growing team shipping LLM tooling. Strong fit for your RAG and FastAPI work.',
}

export const LETTER_TEXT = `Dear Northbeam team,\n\nI build production RAG systems with FastAPI and ChromaDB, and I recently shipped a French voice agent end to end. Your work on LLM tooling is exactly where I want to grow, and my Next.js and Python background maps directly to this role's stack.`

export const KANBAN = {
  saved:     ['Vercel', 'Mistral', 'Cohere'],
  applied:   ['Linear', 'Supabase', 'Modal', 'Railway', 'Fly.io', 'Render', 'Neon', 'PlanetScale'],
  interview: [{ company: 'Algolia', note: 'Thu 10:00' }, { company: 'Datadog', note: '' }],
  offer:     [] as { company: string; note: string }[],
}
