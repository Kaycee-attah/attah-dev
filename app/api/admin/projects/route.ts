import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

const arrays = (b: Record<string, unknown>) => ({
  ...b,
  stack: Array.isArray(b.stack) ? b.stack : [],
  metrics: Array.isArray(b.metrics) ? b.metrics : [],
})

export async function GET() {
  try {
    const { rows } = await db.list('projects', { orderBy: 'sort_order', ascending: true })
    return NextResponse.json({ projects: rows })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const project = await db.insert('projects', arrays(await req.json()))
    return NextResponse.json({ project }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, ...updates } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    const project = await db.update('projects', String(id), arrays(updates))
    return NextResponse.json({ project })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    await db.remove('projects', id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}
