// The portfolio's public address. Served through the Cloudflare relay (relay/)
// because some Nigerian networks can't reach Vercel's servers directly.
// Change it here (or with NEXT_PUBLIC_SITE_URL) when a custom domain is added.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://attah-dev.pages.dev').replace(/\/$/, '')
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '')
