# Search engine and AI answer engine runbook

Date: 2026-12-02. Marketing canonical: `https://kaplun.tech`. `partners.kaplun.tech` is the
partner app and dashboard: never verify it, submit it, or point a canonical or sitemap at it.

Production is deployed and indexable as of 2026-12-02: the home page is `index, follow`, its
canonical and sitemap are on `https://kaplun.tech`, and both India pages return 200. Re-run the
checks in section 8 after any deploy that changes routes, robots or the edge configuration.

## 1. Environment variables

Set these in Vercel → Project → Settings → Environment Variables (Production), or in `.env.local`
for local checks. `NEXT_PUBLIC_*` values are inlined at build time, so redeploy after changing one.

- `NEXT_PUBLIC_SITE_URL` — `https://kaplun.tech`. Drives canonicals, sitemap and JSON-LD; never
  the partner host.
- `NEXT_PUBLIC_ALLOW_INDEXING` — `true`. `false` is the explicit kill switch.
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` — the `content` value of the Search Console HTML tag.
  Renders `<meta name="google-site-verification" content="...">`.
- `NEXT_PUBLIC_BING_SITE_VERIFICATION` — the `content` value of the Bing `msvalidate.01` tag.
  Renders `<meta name="msvalidate.01" content="...">`.
- `INDEXNOW_KEY` — the key, also written to `public/<key>.txt`. Used by `npm run seo:indexnow`;
  the Next build does not need it.

The two verification tokens are public by design — they are rendered in page HTML. They are not
secrets, but do not commit real values to this repository; set them in the deployment environment.
An empty token emits no tag: `src/lib/metadata.ts` only adds the `verification` field when at least
one token is present, so local and preview builds stay unchanged.

## 2. Google Search Console

1. Open [Search Console](https://search.google.com/search-console) → **Add property**.
2. Add a **URL-prefix** property for `https://kaplun.tech/`. The **Domain** property needs DNS
   verification and cannot use the HTML tag; add it too if DNS access is available.
3. Choose the **HTML tag** method, copy only the `content` value, and set
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to it. Redeploy.
4. Confirm the tag is live (see the curls in section 8), then click **Verify** in Search Console.
5. **Sitemaps** → submit `https://kaplun.tech/sitemap.xml`.
6. **URL Inspection** → test the live URL and **Request indexing** for:
   - `https://kaplun.tech/`
   - `https://kaplun.tech/influencer-marketing-india`
   - `https://kaplun.tech/guides/influencer-marketing-india`
   - `https://kaplun.tech/guides/klugklug-alternatives`
   - `https://kaplun.tech/guides/influencer-in-alternatives`
   - `https://kaplun.tech/guides/chtrbox-alternatives`

   The three alternatives guides return 200 only after the wave-2 deploy; confirm each with
   section 8 before requesting indexing, because a request for a URL that still 404s fails.

Indexing requests are hints with a daily quota, not a publishing action. Crawling, indexing and
ranking are Google's decisions; nothing here guarantees a listing.

### Domain property covers every subdomain

A **Domain** property (`kaplun.tech`, no scheme) includes `www`, `dev` and `partners`, so their
crawl errors land in the marketing site's Page indexing report. The `dev.kaplun.tech` preview
tunnel is the one host that can generate them: when the tunnel is offline Cloudflare answers `502`
on every path and Google files each known URL as "Server error (5xx)".

1. Confirm the host is no longer crawlable: `cloudflare/dev-host-guard/` answers `/robots.txt`
   with `Disallow: /` and every crawler with `410 Gone`, while the tunnel keeps serving the
   developer. `partners.kaplun.tech/robots.txt` serves the same policy.
2. If a preview URL still appears in results after the next crawl, use **Removals** → **New
   request** → **Temporarily remove URL** → prefix `https://dev.kaplun.tech/`. Removing a URL
   that already answers `410` or is robots-blocked is normally rejected, so only do this for a
   result that is still live.
3. Re-run `npm run verify:indexing`. `dev.kaplun.tech` must not answer `5xx`, and `partners` must
   answer `noindex` or redirect to the apex.
4. Page indexing → after the next crawl, **Validate fix**. The 5xx bucket is the only thing
   blocking that report; the apex has no crawl defect (50/50 sitemap URLs return a direct `200`).

### Favicon in search results

Observed 2026-12-05: Google's favicon service still served the pre-rebuild pink/teal mark
(`Last-Modified: 2026-10-18`) although `/favicon.ico` had already been replaced on 2026-12-04.
That is Google's cache, not the site: the live head declared the new icon and Googlebot-Image
could fetch it.

Google caches a site's favicon and re-fetches it on its own schedule (days to months). Two rules:

- **Use a versioned, unhashed filename, then freeze it.** The declared icons are
  `/brand/kaplun-icon-v2.ico`, `/brand/kaplun-icon-v2-192.png`,
  `/brand/kaplun-icon-v2-512.png` and `/brand/kaplun-apple-icon-v2-180.png`, set by `icons` in
  `src/app/layout.tsx` and `src/app/manifest.ts`. The `v2` name exists because Google had cached
  the old logo against `/favicon.ico`; re-fetching a stable URL does not invalidate that cache. On
  a logo change, copy the files to a `v3` name and update every reference; never overwrite a
  version that has already been published. Do not move icons back into `src/app/`: that
  convention emits `/favicon.ico?favicon.<build-hash>.ico`, a new URL on every deploy.
- **The file must be square and large enough.** The ICO carries 16, 32, 48, 96, 144 and 256 px
  entries. Google supports ICO, PNG, JPEG, BMP, GIF and TIFF favicons, not SVG; the SVG stays
  last for browsers only.

`/favicon.ico` remains a copy of the same mark for crawlers and older HTML that still requests it.
`next.config.ts` caches `/brand/:path*` immutably; the version in the filename, not the header, is
what makes a rebrand reach Google.

`robots.txt` allows the icons. After a deploy, request indexing for `https://kaplun.tech/`; the
icon itself refreshes on Google's timetable and there is no API to force it.

### Site name in search results

Observed 2026-12-05: the India page ranked, but Google printed the domain `kaplun.tech` above the
title instead of the brand. The live page already carried the required signals
(`WebSite.name = "Kaplun"`, `og:site_name = "Kaplun"`, title starting with "Kaplun"), so this is
Google's confidence/cache lag, not a missing tag.

The homepage now carries:

- `WebSite` with `name: "Kaplun"`, `alternateName: ["Kaplun Tech"]`, and the canonical
  `https://kaplun.tech/` URL.
- A `WebPage` node whose `about` and `publisher` point at the `Organization`, so the brand is
  named in the page entity as well as the site entity.
- An `Organization` with a 512×512 PNG logo (Google's logo guidance does not accept SVG) and the
  same alternate name.

Do not add `kaplun.tech` to `alternateName` or use it as `name`: Google treats either as an
approved site name and will keep printing the domain. If Google still shows the domain after a
recrawl, the branded fallback is `"Kaplun Tech"` (already supplied), never the domain.

Only the site owner can move this along: Search Console → URL Inspection → `https://kaplun.tech/`
→ Request indexing, then repeat for the India page. Site names are automated and can take days to
weeks after the home page is recrawled.

## 3. Bing Webmaster Tools and IndexNow

Bing's index feeds Bing search and Copilot, and ChatGPT search has leaned on it, so it is the
lever for ChatGPT citation as well as Bing itself.

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters) → **Add site** →
   `https://kaplun.tech`. Importing from Search Console is optional.
2. Verify with the **HTML meta tag** method: copy the `msvalidate.01` `content` value into
   `NEXT_PUBLIC_BING_SITE_VERIFICATION`, redeploy, then verify.
3. **Sitemaps** → submit `https://kaplun.tech/sitemap.xml`.
4. Create the IndexNow key file:
   - Generate or choose a key of 8–128 letters, digits or dashes (Bing Webmaster Tools →
     **IndexNow** can generate one). The key is public, not a secret.
   - Create `public/<key>.txt` containing the key (a trailing newline is fine).
   - Deploy and confirm `https://kaplun.tech/<key>.txt` returns the key as plain text.
   - Set `INDEXNOW_KEY=<key>` locally (or in the job that submits).
5. Submit every sitemap URL:

   ```bash
   npm run seo:indexnow -- --dry-run   # prints the payload; never posts
   npm run seo:indexnow                # POSTs to https://api.indexnow.org/indexnow
   ```

   The script reads `https://kaplun.tech/sitemap.xml`, builds `{host, key, keyLocation, urlList}`
   and posts once. Before posting it checks `public/<key>.txt`; if the file is missing or its
   content is not the key, it exits with the exact file to create and does not post. `--base`
   overrides the origin and `--key` overrides `INDEXNOW_KEY`. `--dry-run` performs the local
   checks and prints the payload only.

Run IndexNow after a deploy that changes URLs (new guides, changed slugs), not on every deploy.
Re-posting the same URLs gains nothing.

**Submitted 2026-12-02:** 49 URLs, HTTP 202. Key file:
`https://kaplun.tech/63a277ed920b9485eabd20cf34647aab.txt`. Re-run only after the sitemap changes.

## 4. ChatGPT / OpenAI

- `OAI-SearchBot` fetches pages for ChatGPT search; `ChatGPT-User` fetches when a user asks
  ChatGPT to open a URL. Both must be allowed in `robots.txt` and at the edge.
- `src/app/robots.ts` allows both, plus `GPTBot` (training) and the other named search agents.
  The live edge returns 200 to them today; if a check in section 8 regresses, see section 7.
- OpenAI has no public URL-submission console. ChatGPT search draws on Bing's index, so Bing
  Webmaster Tools plus IndexNow is the submission path.
- `https://kaplun.tech/llms.txt` summarises the brand, pricing and key pages for AI tools that
  choose to read it. It is supplemental; no engine guarantees reading it.

## 5. Perplexity

- `PerplexityBot` crawls for the index; `Perplexity-User` fetches when a user asks Perplexity to
  visit a URL. Both are allowed in `src/app/robots.ts`.
- Perplexity has no sitemap-submission console in this workflow; crawl access is the requirement.
- The old Cloudflare policy returned 403 to `PerplexityBot`. Managed robots is now off and the
  live check returns 200; if it regresses, see section 7.

## 6. Googlebot vs Google-Extended

- **Googlebot** is Google Search's crawler. It feeds Search results, snippets, AI Overviews and AI
  Mode grounding. Keep it allowed; it is the crawler that matters for discovery.
- **Google-Extended** is a separate product token, not a search crawler. It controls whether
  content may be used to improve Gemini models and for grounding in Gemini apps. Blocking it does
  not remove pages from Search or AI Overviews, and allowing it does not get pages indexed.
- `src/app/robots.ts` currently allows both. The choice is a content policy decision, not an SEO
  switch; do not block Google-Extended expecting to affect Search.

## 7. Cloudflare edge caveat

`kaplun.tech` is proxied through Cloudflare while Vercel serves the build, so zone-level settings
run before a request reaches the origin. Managed robots.txt is currently **off**
(`is_robots_txt_managed=false`): the origin `robots.txt` from `src/app/robots.ts` is what crawlers
receive, and the live checks return 200 for Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot,
Claude-SearchBot, Google-Extended and GPTBot. Do not re-enable managed robots.

A later dashboard change can still reintroduce a block:

- **Managed robots.txt / AI Crawl Control** would rewrite `robots.txt` and can add `Disallow`
  rules for GPTBot, ClaudeBot, Google-Extended, Amazonbot, PerplexityBot and others.
- **Bot Fight Mode**, **Block AI bots** and **WAF custom rules** can return 403 to a named agent
  even when `robots.txt` allows it.

Diagnose with section 8: if the served `robots.txt` contains rules this repository does not
define, or a crawler check returns 403 from Cloudflare, the edge has changed. Fix that setting in
the Cloudflare dashboard; do not edit `robots.ts` to compensate.

## 8. Verification curls

```bash
BASE=https://kaplun.tech

# Hosts under the domain property (sitemap, robots, preview/partner hosts, canonical origin)
npm run verify:indexing

# Favicon: versioned URLs (no build hash) and Googlebot-Image can fetch them
curl -sS "$BASE/" | grep -Eo '<link rel="(icon|apple-touch-icon)"[^>]*>'
for p in /brand/kaplun-icon-v2.ico /brand/kaplun-icon-v2-192.png \
  /brand/kaplun-icon-v2-512.png /brand/kaplun-apple-icon-v2-180.png; do
  printf '%-42s %s\n' "$p" "$(curl -sS -o /dev/null -w '%{http_code} %{content_type}' -A 'Googlebot-Image/1.0' "$BASE$p")"
done

# Indexable, self-canonical, verification tags present
curl -sS "$BASE/" | grep -Eo '<meta name="(robots|google-site-verification)"[^>]*>'
curl -sS "$BASE/" | grep -Eo '<meta name="msvalidate.01"[^>]*>'
curl -sS "$BASE/" | grep -Eo '<link rel="canonical"[^>]*>'

# Requested URLs return 200
for p in / /influencer-marketing-india /guides/influencer-marketing-india \
  /guides/klugklug-alternatives /guides/influencer-in-alternatives /guides/chtrbox-alternatives; do
  printf '%-44s %s\n' "$p" "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE$p")"
done

# Sitemap: one <loc> per indexable route, all on kaplun.tech, no /partners
curl -sS "$BASE/sitemap.xml" | grep -c '<loc>'
curl -sS "$BASE/sitemap.xml" | grep -o '<loc>[^<]*</loc>'

# Served robots.txt must match the repository rules (otherwise the edge manages it)
curl -sS "$BASE/robots.txt"

# IndexNow key file
curl -sS "$BASE/<key>.txt"
```

Crawler access, by user agent (expect `200`; a `403` names the blocking layer):

```bash
check() { curl -sS -o /dev/null -w "$1 %{http_code}\n" -A "$2" "$BASE/"; }
check Googlebot       "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
check Bingbot         "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"
check OAI-SearchBot   "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.4; +https://openai.com/searchbot"
check ChatGPT-User    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot"
check PerplexityBot   "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)"
check Perplexity-User "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)"
```

## 9. Limits and follow-up

- Verification proves ownership; it does not index anything. Sitemap submission and URL Inspection
  requests are hints, not commands.
- Check **Page indexing** in Search Console and **Site Explorer** in Bing Webmaster Tools after
  about a week; investigate `noindex`, canonical mismatches or 403s rather than resubmitting.
- `NEXT_PUBLIC_ALLOW_INDEXING=false` makes every route `noindex` and the robots file disallow all;
  if tags disappear, check that first.
- Re-run `npm run seo:indexnow` when the sitemap gains or loses URLs; keep the key file and
  `INDEXNOW_KEY` in sync.
- No submission here guarantees a Google, Bing, ChatGPT or Perplexity listing or citation.
