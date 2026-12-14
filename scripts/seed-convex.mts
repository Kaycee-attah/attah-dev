// Loads the content in lib/data into a Convex deployment (replaces those tables).
// Usage: npx tsx scripts/seed-convex.mts <convex-url>
// Needs PORTFOLIO_SERVER_KEY in .env.local. Leads, analytics and blog posts are not touched.
import { readFileSync } from 'node:fs'
import { ConvexHttpClient } from 'convex/browser'
import { anyApi as api } from 'convex/server'
import { allProjects } from '../lib/data/projects'
import { experiences, education } from '../lib/data/experience'
import { services, betaSlots } from '../lib/data/services'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => {
    const i = l.indexOf('=')
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, '')]
  }),
)
const url = process.argv[2]
if (!url) throw new Error('Pass the Convex URL.')
const key = env.PORTFOLIO_SERVER_KEY
const client = new ConvexHttpClient(url)
const day = (i: number) => new Date(Date.UTC(2026, 0, 1) + i * 1000).toISOString()

const projectRows = allProjects.map((p, i) => ({
  id: p.id,
  created_at: day(i),
  title: p.name,
  tagline: p.type,
  description: p.description,
  stack: p.stack,
  live_url: p.liveUrl,
  github_url: p.githubUrl,
  case_study_url: 'caseStudyUrl' in p && p.caseStudyUrl ? p.caseStudyUrl : null,
  status: 'live',
  featured: p.featured,
  sort_order: i,
  category: p.category,
  number: p.number,
  type: p.type,
  metrics: p.metrics,
}))

const experienceRows = experiences.map((e, i) => ({
  id: e.id,
  created_at: day(i),
  role: e.role,
  company: e.company,
  location: e.location,
  period: e.period,
  status: e.status,
  status_label: e.statusLabel,
  bullets: e.bullets,
  stack: e.stack,
  stack_lit: e.stackLit,
  sort_order: i,
}))

const educationRows = [{
  id: 'education',
  created_at: day(0),
  degree: education.degree,
  school: education.school,
  period: education.period,
  status: education.status,
  gpa: education.gpa,
  gpa_max: education.gpaMax,
  tags: education.tags,
}]

const serviceRows = services.map((s, i) => ({
  id: s.id,
  created_at: day(i),
  service_id: s.id,
  name: s.name,
  description: s.description,
  icon: s.icon,
  icon_bg: s.iconBg,
  sub: s.sub,
  price: s.price,
  price_unit: s.priceUnit || null,
  slots_total: betaSlots.total,
  slots_remaining: betaSlots.total - betaSlots.taken,
  status: 'open',
  features: s.features,
  cta: s.cta,
  cta_style: s.ctaStyle,
  featured: s.featured,
  visible: true,
  sort_order: i,
}))

for (const [table, rows] of [
  ['projects', projectRows],
  ['experience_entries', experienceRows],
  ['education_entries', educationRows],
  ['services', serviceRows],
] as const) {
  const n = await client.mutation(api.rows.replaceAll, { key, table, rows })
  console.log(`${table}: ${n} rows`)
}
