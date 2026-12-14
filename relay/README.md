# Relay: attah-dev.pages.dev

Some Nigerian networks can't reach Vercel's newer addresses, so the site is served
through Cloudflare (reachable everywhere) at **https://attah-dev.pages.dev**.
See `public/_worker.js` for what it does.

Deploy (only needed when `_worker.js` changes):

    npx wrangler pages deploy relay/public --project-name attah-dev --branch main

Secret (same value as `RELAY_SECRET` in Vercel):

    npx wrangler pages secret put RELAY_SECRET --project-name attah-dev
