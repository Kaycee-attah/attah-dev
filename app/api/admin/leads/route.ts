import { NextRequest, NextResponse } from 'next/server'
import { db, dbError } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = 20
  try {
    const { rows, total } = await db.list('productiq_leads', {
      ...(status && status !== 'all' ? { eq: { status } } : {}),
      offset: (page - 1) * limit,
      limit,
    })
    return NextResponse.json({ leads: rows, total }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const {
    id, status, notes,
    calendly_clicked, called,
    became_client, revenue,
  } = await req.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

  const updateData: Record<string, unknown> = {}
  if (status !== undefined) updateData.status = status
  if (notes !== undefined) updateData.notes = notes
  if (calendly_clicked !== undefined) updateData.calendly_clicked = calendly_clicked
  if (called !== undefined) updateData.called = called
  if (became_client !== undefined) updateData.became_client = became_client
  if (revenue !== undefined) updateData.revenue = revenue

  try {
    await db.update('productiq_leads', String(id), updateData)
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    await db.remove('productiq_leads', id)
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: dbError(err) }, { status: 500 })
  }
}
