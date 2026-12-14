import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const { rows } = await db.list('blog_posts', { eq: { slug, status: 'published' }, limit: 1 })
    if (!rows.length) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    return NextResponse.json({ post: rows[0] })
  } catch {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }
}
