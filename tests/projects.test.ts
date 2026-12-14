import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { allProjects, featuredProjects, projectFilters } from '@/lib/data/projects'
import { fuegeCaseStudy, hmsCaseStudy } from '@/lib/data/casestudies'

const root = path.resolve(__dirname, '..')

// Some Nigerian networks can't reach these hosts (see relay/README.md),
// so visitors there would see a dead link. Live links go through a relay.
const UNREACHABLE_HOSTS = ['.vercel.app', '.onrender.com']

describe('project list', () => {
  it('has unique ids', () => {
    const ids = allProjects.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('is numbered 01, 02, 03... in order', () => {
    allProjects.forEach((p, i) => expect(p.number).toBe(String(i + 1).padStart(2, '0')))
  })

  it('only uses categories that have a filter button', () => {
    for (const p of allProjects) expect(projectFilters).toContain(p.category)
  })

  it.each(allProjects.map((p) => [p.id, p] as const))('%s has usable links', (_id, p) => {
    for (const url of [p.liveUrl, p.githubUrl]) {
      expect(url === '#' || url.startsWith('/') || url.startsWith('https://')).toBe(true)
      for (const host of UNREACHABLE_HOSTS) expect(url).not.toContain(host)
    }
  })
})

describe('featured projects', () => {
  it('match the projects marked featured, in the same order', () => {
    const marked = allProjects.filter((p) => p.featured).map((p) => p.id)
    expect(featuredProjects.map((p) => p.id)).toEqual(marked)
  })

  it('are numbered in order', () => {
    featuredProjects.forEach((p, i) => expect(p.number).toBe(String(i + 1).padStart(2, '0')))
  })

  it.each(featuredProjects.map((p) => [p.id, p] as const))('%s has a full write-up', (_id, p) => {
    expect(p.overview.description.length).toBeGreaterThan(80)
    expect(p.overview.metrics).toHaveLength(4)
    expect(p.code.lines.length).toBeGreaterThan(5)
    expect(p.outcome).toHaveLength(4)
    // Highlights must be quoted from the text, or nothing gets highlighted.
    expect(p.challenges.problem.text).toContain(p.challenges.problem.highlight)
    expect(p.challenges.solution.text).toContain(p.challenges.solution.highlight)
  })
})

describe('case studies', () => {
  const studies = [fuegeCaseStudy, hmsCaseStudy]

  it('each case study link has a page', () => {
    for (const p of allProjects) {
      if (!('caseStudyUrl' in p) || !p.caseStudyUrl) continue
      expect(existsSync(path.join(root, 'app', '(public)', p.caseStudyUrl, 'page.tsx'))).toBe(true)
    }
  })

  it.each(studies.flatMap((s) => s.screenshots.map((shot) => [shot.path] as const)))(
    'screenshot %s exists',
    (shotPath) => {
      expect(existsSync(path.join(root, 'public', shotPath))).toBe(true)
    },
  )
})
