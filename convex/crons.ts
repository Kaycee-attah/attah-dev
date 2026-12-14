import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()
crons.daily('prune old page views', { hourUTC: 3, minuteUTC: 0 }, internal.rows.prunePageviews)
export default crons
