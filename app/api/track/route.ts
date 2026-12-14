import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { db, dbError } from '@/lib/db'
import { getClientIp, getClientPlace } from '@/lib/rateLimiter'

function getDevice(ua: string): string {
  if (/mobile|android|iphone|ipod/i.test(ua)) return 'mobile'
  if (/tablet|ipad/i.test(ua)) return 'tablet'
  return 'desktop'
}

function getBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge'
  if (/chrome/i.test(ua)) return 'Chrome'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  if (/opera|opr/i.test(ua)) return 'Opera'
  return 'Other'
}

export async function POST(req: NextRequest) {
  try {
    const { pathname, referrer } = await req.json()

    if (!pathname) {
      return NextResponse.json({ error: 'pathname required' }, { status: 400 })
    }

    // Get headers
    const ua = req.headers.get('user-agent') || ''
    const ip = getClientIp(req)
    const { country, city } = getClientPlace(req)

    // Privacy-first visitor ID: daily rotating hash, no stored IP
    const salt = process.env.ANALYTICS_SALT || 'default-salt'
    const today = new Date().toISOString().slice(0, 10)
    const visitorId = createHash('sha256')
      .update(`${ip}${ua}${salt}${today}`)
      .digest('hex')
      .slice(0, 16)

    // Session ID: hourly rotating
    const hour = new Date().toISOString().slice(0, 13)
    const sessionId = createHash('sha256')
      .update(`${ip}${ua}${salt}${hour}`)
      .digest('hex')
      .slice(0, 16)

    // Filter bots
    if (/bot|crawler|spider|scraper|lighthouse|headless/i.test(ua)) {
      return NextResponse.json({ ok: true })
    }

    const device = getDevice(ua)
    const browser = getBrowser(ua)

    try {
      await db.insert('pageviews', {
        pathname: String(pathname).slice(0, 300),
        referrer: referrer ? String(referrer).slice(0, 500) : null,
        country,
        city,
        device,
        browser,
        visitor_id: visitorId,
        session_id: sessionId,
        ts: new Date().toISOString(),
      })
    } catch (err) {
      return NextResponse.json({ error: dbError(err) }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Analytics route error:', err)
    return NextResponse.json({ error: 'Failed to track' }, { status: 500 })
  }
}