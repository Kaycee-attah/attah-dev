# Relay: attah-dev.pages.dev

Some Nigerian networks can't reach Vercel's newer addresses, so the site is served
through Cloudflare (reachable everywhere) at **https://attah-dev.pages.dev**.
See `public/_worker.js` for what it does.

Deploy (only needed when `_worker.js` changes):

    npx wrangler pages deploy relay/public --project-name attah-dev --branch main

Secret (same value as `RELAY_SECRET` in Vercel):

    npx wrangler pages secret put RELAY_SECRET --project-name attah-dev

## Other projects' relays

`other-sites/` holds the same relay for other projects the portfolio links to,
each on Cloudflare Pages (free plan):

| Folder | Address | Forwards to |
|---|---|---|
| blood-worth | https://blood-worth.pages.dev | blood-worth.vercel.app |
| stash-vault | https://stash-vault-e14.pages.dev | stash-phi-seven.vercel.app |
| invoice-app-hng | https://invoice-app-hng.pages.dev | stage-2-drab.vercel.app |

Deploy one: `npx wrangler pages deploy relay/other-sites/<folder>/public --project-name <folder> --branch main`
