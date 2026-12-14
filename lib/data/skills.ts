// ─── SKILLS DATA ──────────────────────────────────────────────
// All skills content lives here.
// When the Admin panel is built, these will be fetched
// from the database instead.

export const skillGroups = [
  {
    id: 'frontend',
    label: 'Frontend',
    color: '#60a5fa',
    colorBg: 'rgba(96,165,250,0.08)',
    colorBorder: 'rgba(96,165,250,0.2)',
    skills: [
      { name: 'React',           level: 95 },
      { name: 'Next.js',         level: 92 },
      { name: 'TypeScript',      level: 88 },
      { name: 'Vue 3',           level: 82 },
      { name: 'Angular 17+',     level: 75 },
      { name: 'Tailwind CSS',    level: 90 },
      { name: 'Framer Motion',   level: 78 },
      { name: 'Three.js',        level: 70 },
      { name: 'PWA / Service workers', level: 82 },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    color: '#2dd4bf',
    colorBg: 'rgba(45,212,191,0.08)',
    colorBorder: 'rgba(45,212,191,0.2)',
    skills: [
      { name: 'Kotlin',          level: 75 },
      { name: 'Jetpack Compose', level: 75 },
      { name: 'Capacitor',       level: 82 },
      { name: 'Media3 / ExoPlayer', level: 70 },
      { name: 'Flutter',         level: 55 },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    color: '#4ade80',
    colorBg: 'rgba(74,222,128,0.08)',
    colorBorder: 'rgba(74,222,128,0.2)',
    skills: [
      { name: 'Node.js',         level: 80 },
      { name: 'Express',         level: 78 },
      { name: 'PostgreSQL',      level: 75 },
      { name: 'REST APIs',       level: 85 },
      { name: 'Firebase',        level: 72 },
      { name: 'Convex',          level: 85 },
      { name: 'Hono + OpenAPI',  level: 75 },
      { name: 'Drizzle / PostGIS', level: 68 },
      { name: 'WebRTC',          level: 72 },
    ],
  },
  {
    id: 'tools',
    label: 'Tools & workflow',
    color: '#c084fc',
    colorBg: 'rgba(192,132,252,0.08)',
    colorBorder: 'rgba(192,132,252,0.2)',
    skills: [
      { name: 'Git & GitHub',   level: 90 },
      { name: 'TanStack Query', level: 88 },
      { name: 'Supabase',       level: 82 },
      { name: 'Vercel',         level: 85 },
      { name: 'Groq AI',        level: 80 },
      { name: 'Resend',         level: 75 },
      { name: 'Axios',          level: 85 },
      { name: 'Vite',           level: 82 },
      { name: 'Recharts',       level: 75 },
      { name: 'Vitest',         level: 82 },
      { name: 'Playwright',     level: 80 },
      { name: 'Cloudflare (R2, Workers)', level: 70 },
      { name: 'Claude API & Claude Code', level: 88 },
    ],
  },
  {
    id: 'other',
    label: 'Hardware & other',
    color: '#f59e0b',
    colorBg: 'rgba(245,158,11,0.08)',
    colorBorder: 'rgba(245,158,11,0.2)',
    skills: [
      { name: 'Python',          level: 65 },
      { name: 'C++',             level: 72 },
      { name: 'Raspberry Pi / OpenCV', level: 62 },
      { name: 'ESP32 / Arduino', level: 70 },
      { name: 'WCAG AA',         level: 85 },
    ],
  },
]

export const skillsData = {
  title: 'What I',
  titleEm: 'build with.',
}