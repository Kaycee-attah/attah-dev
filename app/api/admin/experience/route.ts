import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

const tableFor = (type: unknown) => (type === 'education' ? 'education_entries' : 'experience_entries')

export async function GET() {
  try {
    const [exp, edu] = await Promise.all([
      db.list('experience_entries', { orderBy: 'sort_order', ascending: true }),
      db.list('education_entries'),
    ])
    return NextResponse.json({ experiences: exp.rows, education: edu.rows[0] || null })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { type, ...data } = await req.json()
    const entry = await db.insert(tableFor(type), data)
    return NextResponse.json({ entry }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, type, ...updates } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    const entry = await db.update(tableFor(type), String(id), updates)
    return NextResponse.json({ entry })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    await db.remove(tableFor(searchParams.get('type')), id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}
