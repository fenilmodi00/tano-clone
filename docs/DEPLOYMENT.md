# Deployment

| Surface           | Host                 | Platform               |
| ----------------- | -------------------- | ---------------------- |
| Marketing site    | partners.kaplun.tech | Vercel (GitHub `main`) |
| Creator dashboard | app.kaplun.tech      | Cloudflare Worker      |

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

The dashboard lives in its own repository, `fenilmodi00/creator-dashboard`. Its GitHub Actions
workflow, in order:

1. Runs format, lint, typecheck, unit/worker tests, fidelity, build and a Worker bundle dry run.
2. Runs the Playwright browser smoke suite.
3. Applies committed Drizzle migrations with `LAYERBASE_DATABASE_URL`.
4. Deploys the Worker with Wrangler.
5. Checks `https://app.kaplun.tech/health`.

The Worker owns `/api/*`, `/r/*`, `/reports/*` and `/health`; every other path is the SPA. Login
is at `https://app.kaplun.tech/auth/sign-in`; the legacy `/partner/login` and `/merchant/login`
paths redirect there.

## Checks

```bash
npm run check          # marketing: format, content, lint, typecheck, tests, build, static assert
bun run check          # dashboard: format, lint, typecheck, tests, fidelity, build
```
