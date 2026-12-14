import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const id = searchParams.get('id')
  try {
    if (id) {
      const post = await db.get('blog_posts', id)
      if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
      return NextResponse.json({ post })
    }
    const { rows } = await db.list('blog_posts', status && status !== 'all' ? { eq: { status } } : {})
    return NextResponse.json({ posts: rows })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const post = await db.insert('blog_posts', await req.json())
    return NextResponse.json({ post }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, ...updates } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    const post = await db.update('blog_posts', String(id), updates)
    return NextResponse.json({ post })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    await db.remove('blog_posts', id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}
