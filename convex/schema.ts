import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

// Every table keeps the row exactly as the site uses it (`data`), plus the two
// fields every row had in the old Supabase tables: a string `id` and an ISO
// `created_at`. `ts` (milliseconds) is kept for date-range queries.
const row = {
  id: v.string(),
  created_at: v.string(),
  ts: v.number(),
  data: v.any(),
}

export default defineSchema({
  projects: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  experience_entries: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  education_entries: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  services: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  blog_posts: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  productiq_leads: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  productiq_analytics: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
  pageviews: defineTable(row).index('by_rid', ['id']).index('by_ts', ['ts']),
})
