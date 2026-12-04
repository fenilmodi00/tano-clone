# Deployment

| Surface           | Host                 | Platform                  |
| ----------------- | -------------------- | ------------------------- |
| Marketing site    | kaplun.tech          | Vercel (GitHub `main`)    |
| Creator dashboard | partners.kaplun.tech | Cloudflare Worker         |
| Preview tunnel    | dev.kaplun.tech      | Cloudflare Tunnel (local) |

## Marketing site (Vercel)

The marketing site is deployed from `fenilmodi00/tano-clone` on Vercel at `kaplun.tech`; the
`/partners` chooser is served on `partners.kaplun.tech`. A push to `main` triggers the production
build; Vercel runs `npm run build` (Next.js) and serves the prerendered routes.

`partners.kaplun.tech/` is an app host: it 307s to `/partners`. Do not set
`NEXT_PUBLIC_SITE_URL` to that host for the marketing build, or every canonical, sitemap URL and
JSON-LD `@id` points at the sign-in chooser.

Set these project environment variables in Vercel:

- `NEXT_PUBLIC_SITE_URL=https://kaplun.tech` — canonicals, sitemap and structured data.
- `NEXT_PUBLIC_ALLOW_INDEXING=true` — production default; set `false` only as an explicit kill
  switch. Preview/local builds stay out of the index unless it is `true`.

`output: "standalone"` is Docker-only (`NEXT_OUTPUT=standalone`); Vercel uses the normal
Next.js build.

The former Cloudflare Workers build path (`vinext`, `cloudflare.config.ts`, `worker/`) is retired.
The `tano-clone` Worker has no custom domain and must not be deployed again: Cloudflare hosts only
the creator dashboard Worker.

There is no `vercel.json`: Vercel auto-detects Next.js, runs `npm run build`, and its install cache
works best with the default install command (forcing `npm ci` would discard the cached
`node_modules`). `engines.node` is pinned to `24.x` to match the project's Node setting. Hosting
policy (CSP, security and cache headers, redirects) stays in `next.config.ts` so the same rules
apply to `next dev`, `next start`, Docker and Vercel.

`.vercelignore` keeps CLI uploads to what `next build` reads: capture evidence (`docs/`), AEO audit
output (`aeo/`), the separate `creator-dashboard/` checkout and the retired Cloudflare build
(`.cloudflare/`, `.vinext/`, `dist/`) would otherwise add about 2 GB to every `vercel deploy`.

### Analytics and Speed Insights

Both packages are mounted by the consent-gated loader in
`src/app/_runtime/consent-analytics.tsx`: nothing is sent until the visitor accepts analytics in
the cookie banner, and withdrawing consent reloads the page so no further events are queued.
The scripts and endpoints are first-party (`/_vercel/insights/*`,
`/_vercel/speed-insights/*`), which is why the production CSP needs no third-party script origin.

Web Analytics is enabled for `kaplun-web`; if the project is recreated, enable it once under
Project → Analytics → **Enable**. Speed Insights has no dashboard toggle on Hobby; the free tier
activates when the consent-gated component ships with the next deploy.

Both tools are cookieless; consent is still respected by the loader above. Only consenting
visitors appear in the reports. Hobby meters 50K Web Analytics events per team per month (one-month
window; preview traffic counts, so the consent gate is the only filter) and 10K Speed Insights
events per 30 days, so its Core Web Vitals sample is biased toward consenting visitors.

Preview comments and the Vercel Toolbar are unavailable under the shipped CSP
(`frame-ancestors 'none'`, self-only `script-src`/`connect-src`); production does not need them.

### Static delivery

Every marketing route is prerendered, including `/opengraph-image` (`dynamic = "force-static"`),
so Vercel serves HTML, sitemap, robots, manifest and the OG image from the CDN without invoking a
function. Images, fonts, video and captured extras carry long-lived `Cache-Control` headers from
`next.config.ts`; build output under `/_next/static` keeps Next's immutable policy.

Shared section images use `next/image` with Vercel Image Optimization (AVIF/WebP, 31-day variant
TTL). Hobby includes 5K transformations/month and 300K cache reads; the migrated call sites
generate a few hundred variants. Reel posters and CSS-mask logos stay plain `<img>`/CSS on
purpose: their source pixels are already close to the rendered size, so optimization would only
add quota traffic.

Vercel Functions, ISR, Cron, Middleware, Edge Config, KV and Blob are intentionally unused: the
marketing site has no server-side data, so they would only add cold starts, quotas or another
store to operate.

## Preview tunnel (dev.kaplun.tech)

`dev.kaplun.tech` is a Cloudflare Tunnel to the developer machine, used for live checks against a
local build (`npm run verify:remote`). It is **never indexable**, and it must never be left in a
state where Google crawls it.

`kaplun.tech` is verified in Search Console as a **Domain** property, so every subdomain shares one
coverage report. A tunnel that is down answers `502` on every path, and each URL Google knows on
that host becomes a "Server error (5xx)" page under the marketing property. That is exactly what
the 2026-11-30 crawl recorded: 18 pages of 5xx, all on this host, while all 50 apex URLs returned 200.

Two guards apply:

- `cloudflare/dev-host-guard/` runs on `dev.kaplun.tech/*` and every `p<port>` tunnel hostname.
  It answers `/robots.txt` with `Disallow: /` and every crawler user agent with `410 Gone`, so a
  stopped local service can no longer surface as `5xx`; all other requests are proxied to the
  tunnel. Deploy it after adding or removing a tunnel hostname:

  ```bash
  npx wrangler@4 deploy --config cloudflare/dev-host-guard/wrangler.jsonc
  ```

- `next.config.ts` sends `X-Robots-Tag: noindex, nofollow` for the host, alongside the partner
  host. A tunnel session runs without `VERCEL_ENV=production`, so `site.allowIndexing` is false:
  every route renders `noindex` metadata and the origin `robots.txt` is `Disallow: /`. Do not set
  `NEXT_PUBLIC_ALLOW_INDEXING=true` in a tunnel session.

`partners.kaplun.tech/robots.txt` is served by `partner-host-redirects` with `Disallow: /`; the
marketing paths keep their `308` to the apex, and the dashboard is not a crawl target.

```bash
npm run verify:indexing                                   # live kaplun.tech and its subdomains
npm run verify:indexing -- --origin http://127.0.0.1:3000 # Host-header guard on a local server
```

Both forms exit non-zero if a host under the domain serves an indexable copy of the site, answers
`5xx`, or if the sitemap lists a URL that is not a direct `200`.

## Creator dashboard (Cloudflare)

The creator dashboard lives in its own repository, `fenilmodi00/creator-dashboard`. It runs as a
Cloudflare Worker on zone routes under `partners.kaplun.tech`; Vercel serves the marketing site on
`kaplun.tech` and the `/partners` chooser on `partners.kaplun.tech`. The Worker owns only the
dashboard paths:

- `/auth/*`, `/app` and `/app/*`, `/api/*`
- `/assets/*`, `/fonts/*`
- `/invite/*`, `/data-deletion`
- `/partner/*` and `/merchant/*` (legacy login redirects)
- `/r/*`, `/reports/*`, `/health`

Marketing paths are not allowed to fall through to Vercel. A second Worker,
`partner-host-redirects`, owns the marketing prefixes on the partner host and 308s them to the
same path on `https://kaplun.tech`; `/partners`, `/app`, `/auth`, `/api` and the app assets stay on
the partner surface. Its source is versioned at `cloudflare/partner-host-redirects/`; deploy it with:

```bash
npx wrangler@4 deploy --config cloudflare/partner-host-redirects/wrangler.jsonc
```

When a new top-level marketing route is added, add its exact path and `/*` pattern to that
Worker's route list. Otherwise it falls through to Vercel and serves a second copy on the partner
host.

The creator-dashboard Worker's GitHub Actions workflow, in order:

1. Runs format, lint, typecheck, unit/worker tests, fidelity, build and a Worker bundle dry run.
2. Runs the Playwright browser smoke suite.
3. Applies committed Drizzle migrations with `LAYERBASE_DATABASE_URL`.
4. Deploys the Worker and its zone routes with Wrangler.
5. Checks `https://partners.kaplun.tech/health`.

Login is at `https://partners.kaplun.tech/auth/sign-in`; the legacy `/partner/login` and
`/merchant/login` paths redirect there. `app.kaplun.tech` is retired.

## Checks

```bash
npm run check          # marketing: format, content, lint, typecheck, tests, build, static assert
bun run check          # dashboard: format, lint, typecheck, tests, fidelity, build
```
