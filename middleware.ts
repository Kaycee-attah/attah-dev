import { NextRequest, NextResponse } from 'next/server'

// Content the public pages read through the admin API (GET only).
const PUBLIC_READS = ['/api/admin/projects', '/api/admin/experience', '/api/admin/services']

function signedIn(req: NextRequest) {
  const session = req.cookies.get('admin_session')?.value
  return !!session && !!process.env.ADMIN_SESSION_SECRET && session === process.env.ADMIN_SESSION_SECRET
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Admin API: everything needs the admin session except logging in/out and
  // the public content reads. (Before, these routes had no check at all.)
  if (pathname.startsWith('/api/admin')) {
    if (pathname.startsWith('/api/admin/login') || pathname.startsWith('/api/admin/logout')) return NextResponse.next()
    if (req.method === 'GET' && PUBLIC_READS.includes(pathname)) return NextResponse.next()
    if (!signedIn(req)) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
    return NextResponse.next()
  }

  // Admin pages (not /admin/login)
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    if (!signedIn(req)) return NextResponse.redirect(new URL('/admin/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
