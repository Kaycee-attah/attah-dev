import { v, ConvexError } from 'convex/values'
import { mutation, query, internalMutation, type QueryCtx } from './_generated/server'

// The website's server (Next.js API routes) is the only caller. Every function
// takes `key`, which must match PORTFOLIO_SERVER_KEY in the Convex environment,
// so nobody can read leads or change content by calling Convex directly.

export const TABLES = [
  'projects',
  'experience_entries',
  'education_entries',
  'services',
  'blog_posts',
  'productiq_leads',
  'productiq_analytics',
  'pageviews',
] as const
type Table = (typeof TABLES)[number]
const table = v.union(...TABLES.map((t) => v.literal(t)))

function checkKey(key: string) {
  const expected = process.env.PORTFOLIO_SERVER_KEY
  if (!expected || key !== expected) throw new ConvexError('Not allowed.')
}

type Doc = { id: string; created_at: string; ts: number; data: Record<string, unknown> }
const shape = (d: Doc) => ({ ...d.data, id: d.id, created_at: d.created_at })

const scalar = v.union(v.string(), v.number(), v.boolean(), v.null())

async function load(ctx: QueryCtx, t: Table, sinceTs?: number) {
  const q = ctx.db.query(t).withIndex('by_ts', (i) => (sinceTs ? i.gte('ts', sinceTs) : i))
  return (await q.order('desc').collect()) as unknown as Doc[]
}

function matches(d: Doc, eq?: Record<string, string | number | boolean | null>) {
  if (!eq) return true
  return Object.entries(eq).every(([k, val]) => (k === 'id' ? d.id : d.data?.[k]) === val)
}

/** Rows, newest first unless `orderBy` is given. Returns the page and the total that matched. */
export const list = query({
  args: {
    key: v.string(),
    table,
    eq: v.optional(v.record(v.string(), scalar)),
    sinceTs: v.optional(v.number()),
    orderBy: v.optional(v.string()),
    ascending: v.optional(v.boolean()),
    offset: v.optional(v.number()),
    limit: v.optional(v.number()),
    fields: v.optional(v.array(v.string())),
  },
  handler: async (ctx, a) => {
    checkKey(a.key)
    let docs = (await load(ctx, a.table, a.sinceTs)).filter((d) => matches(d, a.eq))
    if (a.orderBy) {
      const f = a.orderBy
      const val = (d: Doc) => (f === 'created_at' ? d.ts : (d.data?.[f] as number | string | undefined))
      docs = [...docs].sort((x, y) => {
        const p = val(x), q = val(y)
        if (p === q) return 0
        if (p === undefined || p === null) return 1
        if (q === undefined || q === null) return -1
        return (p < q ? -1 : 1) * (a.ascending === false ? -1 : 1)
      })
    }
    const total = docs.length
    const start = a.offset ?? 0
    const page = a.limit !== undefined ? docs.slice(start, start + a.limit) : docs.slice(start)
    const rows = page.map(shape).map((r) =>
      a.fields ? Object.fromEntries(a.fields.map((f) => [f, (r as Record<string, unknown>)[f]])) : r,
    )
    return { rows, total }
  },
})

export const count = query({
  args: { key: v.string(), table, sinceTs: v.optional(v.number()) },
  handler: async (ctx, a) => {
    checkKey(a.key)
    return (await load(ctx, a.table, a.sinceTs)).length
  },
})

export const get = query({
  args: { key: v.string(), table, id: v.string() },
  handler: async (ctx, a) => {
    checkKey(a.key)
    const d = await ctx.db.query(a.table).withIndex('by_rid', (i) => i.eq('id', a.id)).unique()
    return d ? shape(d as unknown as Doc) : null
  },
})

function cleanData(row: Record<string, unknown>) {
  const { id: _id, created_at: _c, ...data } = row
  void _id; void _c
  return JSON.parse(JSON.stringify(data)) as Record<string, unknown>
}

export const insert = mutation({
  args: { key: v.string(), table, row: v.any() },
  handler: async (ctx, a) => {
    checkKey(a.key)
    const row = (a.row ?? {}) as Record<string, unknown>
    const id = typeof row.id === 'string' && row.id ? row.id : crypto.randomUUID()
    const existing = await ctx.db.query(a.table).withIndex('by_rid', (i) => i.eq('id', id)).unique()
    if (existing) throw new ConvexError('A row with that id already exists.')
    const created_at = typeof row.created_at === 'string' ? row.created_at : new Date().toISOString()
    const doc = { id, created_at, ts: Date.parse(created_at) || Date.now(), data: cleanData(row) }
    await ctx.db.insert(a.table, doc)
    return shape(doc)
  },
})

export const update = mutation({
  args: { key: v.string(), table, id: v.string(), patch: v.any() },
  handler: async (ctx, a) => {
    checkKey(a.key)
    const d = await ctx.db.query(a.table).withIndex('by_rid', (i) => i.eq('id', a.id)).unique()
    if (!d) throw new ConvexError('Not found.')
    const data = { ...(d.data as Record<string, unknown>), ...cleanData((a.patch ?? {}) as Record<string, unknown>) }
    await ctx.db.patch(d._id, { data })
    return shape({ ...(d as unknown as Doc), data })
  },
})

export const remove = mutation({
  args: { key: v.string(), table, id: v.string() },
  handler: async (ctx, a) => {
    checkKey(a.key)
    const d = await ctx.db.query(a.table).withIndex('by_rid', (i) => i.eq('id', a.id)).unique()
    if (d) await ctx.db.delete(d._id)
    return null
  },
})

/** Replaces a whole table (used once, to load content from the repo or an old backup). */
export const replaceAll = mutation({
  args: { key: v.string(), table, rows: v.array(v.any()) },
  handler: async (ctx, a) => {
    checkKey(a.key)
    for (const d of await ctx.db.query(a.table).collect()) await ctx.db.delete(d._id)
    for (const r of a.rows as Record<string, unknown>[]) {
      const id = typeof r.id === 'string' && r.id ? r.id : crypto.randomUUID()
      const created_at = typeof r.created_at === 'string' ? r.created_at : new Date().toISOString()
      await ctx.db.insert(a.table, { id, created_at, ts: Date.parse(created_at) || Date.now(), data: cleanData(r) })
    }
    return a.rows.length
  },
})

/** Keeps the free plan's storage small: page views older than 400 days are deleted. */
export const prunePageviews = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - 400 * 24 * 60 * 60 * 1000
    const old = await ctx.db.query('pageviews').withIndex('by_ts', (i) => i.lt('ts', cutoff)).take(500)
    for (const d of old) await ctx.db.delete(d._id)
    return old.length
  },
})
