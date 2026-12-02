# 01 — Deploy indexing and the canonical origin

**Action:** Deploy the working tree with `NEXT_PUBLIC_SITE_URL=https://kaplun.tech` and `NEXT_PUBLIC_ALLOW_INDEXING=true`; verify live pages are indexable and self-canonical.

**Evidence:** `aeo/site-audit.md` checks 1, 4, 8 and 13 recorded the pre-deploy failure. Deployed on 2026-12-02 as `dpl_B5QknfPn4U7c2TuYHmzLMBkCDTBU`: home `index, follow`, canonical `https://kaplun.tech`, 49 sitemap URLs, `/partners` excluded, both India pages and the three alternatives guides 200, `llms.txt`/`llms-full.txt` 200.

**Prompts it should move:** all 24 discovery prompts and b01–b05. Without indexing, no page can be cited for any prompt.

**Where it goes:** Vercel production environment and deploy. Files: `src/lib/site.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/partners/page.tsx`.

**Status:** done — live on 2026-12-02.

**Done when:** `curl` shows no `noindex` on `/`, both India pages or the three alternatives guides; every sitemap URL is `https://kaplun.tech…`; `robots.txt` returns allow plus `Sitemap: https://kaplun.tech/sitemap.xml`; `sitemap.xml` lists 49 canonical URLs (50 routes, `/partners` excluded). All confirmed live.

**Caution:** `.env.example:5` still says `NEXT_PUBLIC_ALLOW_INDEXING=false`. If copied into production it overrides the default and closes the site again. Set the production value explicitly to `true`; do not copy the example file.

**Check after deploy:** rerun `python3 .claude/skills/openaeo/scripts/site_check.py kaplun.tech --crawl 40` and compare against `aeo/site-check.json`. Then run `npm run seo:audit`.
