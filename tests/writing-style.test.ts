import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// House style: no em dashes anywhere a visitor can read.
// Use a colon, a comma, brackets or a new sentence instead.
const root = path.resolve(__dirname, '..')
const SCAN = ['app', 'components', 'lib', 'content']
const EXTENSIONS = /\.(tsx?|mdx?|json)$/

function walk(dir: string): string[] {
  // content/ holds local drafts and is not always checked out
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return walk(full)
    return EXTENSIONS.test(name) ? [full] : []
  })
}

describe('writing style', () => {
  it('has no em dashes in pages, components, data or blog posts', () => {
    const offenders: string[] = []
    for (const dir of SCAN) {
      for (const file of walk(path.join(root, dir))) {
        readFileSync(file, 'utf8')
          .split('\n')
          .forEach((line, i) => {
            if (line.includes('—')) offenders.push(`${path.relative(root, file)}:${i + 1}`)
          })
      }
    }
    expect(offenders).toEqual([])
  })
})
