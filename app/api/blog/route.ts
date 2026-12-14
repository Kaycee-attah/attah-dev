import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

export async function GET(req: NextRequest) {
  const status = new URL(req.url).searchParams.get('status') || 'published'
  // Drafts are only listed for the admin (middleware checks the session for /api/admin).
  if (status !== 'published') return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  try {
    const { rows } = await db.list('blog_posts', { eq: { status: 'published' } })
    return NextResponse.json({ posts: rows })
  } catch (err) {
    return NextResponse.json({ error: dbError(err), posts: [] }, { status: 500 })
  }
}
