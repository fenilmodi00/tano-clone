# Deployment

| Surface           | Host                 | Platform               |
| ----------------- | -------------------- | ---------------------- |
| Marketing site    | partners.kaplun.tech | Vercel (GitHub `main`) |
| Creator dashboard | partners.kaplun.tech | Cloudflare Worker      |

## Marketing site (Vercel)

The marketing site, including the `/partners` chooser, is deployed from
`fenilmodi00/tano-clone` on Vercel. A push to `main` triggers the production build; Vercel
runs `npm run build` (Next.js) and serves the prerendered routes.

Set these project environment variables in Vercel:

- `NEXT_PUBLIC_SITE_URL=https://partners.kaplun.tech` — canonicals, sitemap and structured data.
- `NEXT_PUBLIC_ALLOW_INDEXING=true` — only when indexing is intended.

`output: "standalone"` is Docker-only (`NEXT_OUTPUT=standalone`); Vercel uses the normal
Next.js build.

The former Cloudflare Workers build path (`vinext`, `cloudflare.config.ts`, `worker/`) is retired.
The `tano-clone` Worker has no custom domain and must not be deployed again: Cloudflare hosts only
the creator dashboard Worker.

## Creator dashboard (Cloudflare)

The dashboard lives in its own repository, `fenilmodi00/creator-dashboard`. It runs as a
Cloudflare Worker on zone routes under `partners.kaplun.tech`; Vercel keeps the marketing site and
the `/partners` chooser on the same hostname. The Worker owns only the dashboard paths:

- `/auth/*`, `/app` and `/app/*`, `/api/*`
- `/assets/*`, `/fonts/*`
- `/invite/*`, `/data-deletion`
- `/partner/*` and `/merchant/*` (legacy login redirects)
- `/r/*`, `/reports/*`, `/health`

Every other request falls through to Vercel. Its GitHub Actions workflow, in order:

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
