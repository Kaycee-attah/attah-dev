import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

const arrays = (b: Record<string, unknown>) => ({
  ...b,
  features: Array.isArray(b.features) ? b.features : [],
})

export async function GET() {
  try {
    const { rows } = await db.list('services', { orderBy: 'sort_order', ascending: true })
    return NextResponse.json({ services: rows })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const service = await db.insert('services', arrays(await req.json()))
    return NextResponse.json({ service }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, ...updates } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    const service = await db.update('services', String(id), arrays(updates))
    return NextResponse.json({ service })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    await db.remove('services', id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}
