// Invoice app relay (Cloudflare Pages, free plan).
//
// Why: several Nigerian internet providers can't reach Vercel's newer server
// addresses (216.198.79.x / 64.29.17.x), so stage-2-drab.vercel.app just hangs for
// those visitors. Cloudflare is reachable everywhere and can reach Vercel, so
// this relay serves the same site from invoice-app-hng.pages.dev.
// If a custom domain is ever added, point it at Vercel's 76.76.21.21 instead.
//
// What it does: forwards every request to Vercel unchanged, except
//  - Origin/Referer are rewritten to the Vercel address;
//  - redirects that point at the Vercel address are pointed back here;
//  - cookies stay on this address;
//  - the visitor's IP, country and city are passed on with a shared secret,
//    so rate limits and analytics see real visitors, not Cloudflare.

const DEFAULT_UPSTREAM = 'https://stage-2-drab.vercel.app'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const self = url.origin
    const UPSTREAM = env.UPSTREAM || DEFAULT_UPSTREAM

    const headers = new Headers(request.headers)
    for (const name of ['origin', 'referer']) {
      const value = headers.get(name)
      if (value && value.startsWith(self)) headers.set(name, UPSTREAM + value.slice(self.length))
    }
    headers.delete('host')
    if (env.RELAY_SECRET) {
      const cf = request.cf || {}
      headers.set('x-relay-key', env.RELAY_SECRET)
      headers.set('x-relay-client-ip', request.headers.get('cf-connecting-ip') || '')
      headers.set('x-relay-country', cf.country || '')
      headers.set('x-relay-city', encodeURIComponent(cf.city || ''))
    }

    let res
    try {
      res = await fetch(UPSTREAM + url.pathname + url.search, {
        method: request.method,
        headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        redirect: 'manual',
      })
    } catch {
      return new Response('The site is briefly unavailable. Please try again in a moment.', {
        status: 502,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '5' },
      })
    }

    const out = new Headers(res.headers)
    const location = out.get('location')
    if (location && location.startsWith(UPSTREAM)) out.set('location', self + location.slice(UPSTREAM.length))
    const cookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
    if (cookies.length) {
      out.delete('set-cookie')
      for (const c of cookies) out.append('set-cookie', c.replace(/;\s*Domain=[^;]*/gi, ''))
    }
    out.set('x-served-by', 'invoice-app-hng-relay')
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out })
  },
}
