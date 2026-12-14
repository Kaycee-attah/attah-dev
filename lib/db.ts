import 'server-only'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '@/convex/_generated/api'

// ─── DATABASE (Convex) ────────────────────────────────────────
// Server-side only. The old Supabase project paused itself after a week
// without visits; Convex's free plan doesn't pause, and every public page
// also has a copy of its content in lib/data so it renders even if this fails.

type Table =
  | 'projects'
  | 'experience_entries'
  | 'education_entries'
  | 'services'
  | 'blog_posts'
  | 'productiq_leads'
  | 'productiq_analytics'
  | 'pageviews'

export type Row = Record<string, unknown> & { id: string; created_at: string }
type Scalar = string | number | boolean | null

let client: ConvexHttpClient | null = null
function convex() {
  const url = process.env.CONVEX_URL || process.env.NEXT_PUBLIC_CONVEX_URL
  if (!url) throw new Error('CONVEX_URL is not set.')
  client ??= new ConvexHttpClient(url)
  return client
}
function key() {
  const k = process.env.PORTFOLIO_SERVER_KEY
  if (!k) throw new Error('PORTFOLIO_SERVER_KEY is not set.')
  return k
}

export const db = {
  async list(
    table: Table,
    opts: {
      eq?: Record<string, Scalar>
      since?: Date
      orderBy?: string
      ascending?: boolean
      offset?: number
      limit?: number
      fields?: string[]
    } = {},
  ): Promise<{ rows: Row[]; total: number }> {
    const { since, ...rest } = opts
    const res = await convex().query(api.rows.list, {
      key: key(),
      table,
      ...rest,
      ...(since ? { sinceTs: since.getTime() } : {}),
    })
    return res as { rows: Row[]; total: number }
  },
  async count(table: Table, since?: Date): Promise<number> {
    return convex().query(api.rows.count, { key: key(), table, ...(since ? { sinceTs: since.getTime() } : {}) })
  },
  async get(table: Table, id: string): Promise<Row | null> {
    return (await convex().query(api.rows.get, { key: key(), table, id })) as Row | null
  },
  async insert(table: Table, row: Record<string, unknown>): Promise<Row> {
    return (await convex().mutation(api.rows.insert, { key: key(), table, row })) as Row
  },
  async update(table: Table, id: string, patch: Record<string, unknown>): Promise<Row> {
    return (await convex().mutation(api.rows.update, { key: key(), table, id, patch })) as Row
  },
  async remove(table: Table, id: string): Promise<void> {
    await convex().mutation(api.rows.remove, { key: key(), table, id })
  },
}

/** A short, user-safe message for a failed database call. */
export function dbError(err: unknown) {
  console.error('Database error:', err)
  return err instanceof Error ? err.message : 'Database error'
}
