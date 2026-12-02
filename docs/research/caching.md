# Caching and delivery for the marketing site

Status: research report. It does not change runtime behavior.
Scope: `partners.kaplun.tech` (Vercel), Next.js 16.4.6 App Router, 47 fully static routes.
Out of scope: the creator dashboard (Cloudflare Worker, same hostname, different paths).
Read: 2026-12-02.

## 1. Executive recommendation

The site should use two different cache lifetimes for almost every class: a browser-facing policy and a longer, explicitly targeted edge policy. `CDN-Cache-Control` (RFC 9213) is the separation mechanism; do not rely on `s-maxage` alone.

| Asset class | `Cache-Control` (browser, and fallback for CDNs without RFC 9213) | `CDN-Cache-Control` (edge) | Rationale | Risk |
| --- | --- | --- | --- | --- |
| HTML documents (static App Router pages) | `s-maxage=31536000` (Next; left untouched) | `public, max-age=600, stale-while-revalidate=86400` | Browser ignores `s-maxage`, so it has no explicit freshness lifetime and falls back to ETag/heuristics; the edge gets 10 minutes fresh plus one day of SWR. | Up to 10 minutes of stale HTML after a deploy. Vercel forwards Next's `s-maxage` to the browser when the targeted header is present; a private cache ignores it, so heuristic browser freshness is the residual risk. Never apply to dynamic, draft, preview or ISR routes. |
| RSC and prefetch payloads (`?_rsc=…`) | `s-maxage=31536000` (Next; left untouched) | `public, max-age=600, stale-while-revalidate=86400` | The payload is a different representation of the same URL; it must be keyed separately from HTML. | The CDN must keep `_rsc` in the cache key and forward `RSC`/`next-router-prefetch`. Otherwise a client navigation receives HTML or the wrong segment payload. |
| Hashed `/_next/static/*` (JS/CSS chunks) | `public, max-age=31536000, immutable` | `public, max-age=31536000, immutable` | Filenames contain a content hash; the bytes under a URL never change. | Only safe while the hash is in the filename. Do not let a broad HTML rule replace this value. |
| Fonts `/sites/kaplun/fonts/*` | `public, max-age=31536000, immutable` | `public, max-age=31536000, immutable` | Fonts are stable, preloaded and required for first paint. | Filenames are not hashed. Replacing a file at the same path pins the old face for a year. Rename on change. |
| Hash-prefixed captures `/sites/kaplun/extras/*`, `/brand-mark/*` | `public, max-age=31536000, immutable` | `public, max-age=31536000, immutable` | The capture filenames begin with a content hash (`<sha1>-<width>x<height>.<ext>`). | Only valid while every file in these directories keeps that naming contract. |
| Unhashed images `/sites/kaplun/images/*` | `public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800` | `public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800` | Seven days bounds stale content; one day of SWR and seven days of error fallback keep the site intact during an origin incident. | Up to seven days of stale bytes after an in-place replacement. Never use `immutable` here. |
| Media and video `/sites/kaplun/media/*`, `/sites/kaplun/video/*` | `public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800` | `public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800` | Same trade-off as images; video needs Range support at the edge. | Seven-day stale copy after replacement; a cache that mishandles `Range` can serve a partial response as a full one. |
| `/_next/image` | `public, max-age=2678400, must-revalidate` (31 days; optimizer output, overwrites the config value) | `public, max-age=2678400, stale-while-revalidate=604800` | `images.minimumCacheTTL` is 2678400 (31 days), so optimized output is fresh for a month; the edge mirrors it with a week of SWR. | `Vary: Accept` must be part of the CDN key or an AVIF/WebP variant can be served to a browser that cannot decode it. There is no cache invalidation API; a replaced source can stay stale for 31 days. |
| Open Graph image `/opengraph-image` | `public, max-age=86400, stale-while-revalidate=604800` | `public, max-age=86400, stale-while-revalidate=604800` | Social crawlers fetch it rarely; one day is fresh enough, seven days of SWR covers origin work. | The root URL is not content-hashed. Social platforms cache the image longer than HTTP headers anyway. |
| `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest.webmanifest` | `public, max-age=3600, stale-while-revalidate=86400` | `public, max-age=3600, stale-while-revalidate=86400` | Small, deploy-scoped files; one hour is acceptable for crawlers and browsers; SWR absorbs a missed origin. | Crawlers and browsers may keep the old file for an hour after a deploy. |
| Private/user-specific HTML (not present today) | `private, no-cache, no-store, max-age=0, must-revalidate` | `private, no-store` | Never store one visitor's HTML in a shared cache. | A global `CDN-Cache-Control: public, …` rule overrides `private`/`no-store` at Vercel and Cloudflare. Draft Mode is the concrete case. |

Notes on the two header columns:

- `Cache-Control` is the browser policy and the fallback for a CDN that does not implement RFC 9213. `max-age` applies to all caches; `s-maxage` applies only to shared caches and overrides `max-age`. Browsers ignore `s-maxage`.
- `CDN-Cache-Control` is a targeted field: Vercel and Cloudflare evaluate it before `Cache-Control`. It is also forwarded to the browser by Vercel, but browsers do not use it for their own caching decisions.
- The HTML row relies on the CDN honoring `CDN-Cache-Control`. If it does not, the fallback is the browser policy `public, max-age=0, must-revalidate`, which revalidates with the origin instead of serving a year-old document. Deploy only behind an edge that implements RFC 9213 for the edge TTL to take effect, or rewrite `Cache-Control` at the proxy.
- Vercel priority is `Vercel-CDN-Cache-Control` > `CDN-Cache-Control` > `Cache-Control`. Cloudflare priority is `Cloudflare-CDN-Cache-Control` > `CDN-Cache-Control` > `Cache-Control`.
- `Vercel-CDN-Cache-Control` is Vercel-only and stripped before the browser; use it only when Vercel's edge needs a different lifetime from other CDNs. Vercel warns not to set it on Next.js pages/routes that ISR already caches, because header-only caching gives up framework request collapsing, durable storage, 300 ms global purges, instant rollbacks and path grouping. This site is fully static, so `CDN-Cache-Control` is the simpler choice.
- Vercel consumes/strips `s-maxage` and `stale-while-revalidate` only when `Cache-Control` is the only cache header. When a targeted header is also present, Vercel forwards `Cache-Control` as-is. The final HTML policy sets an explicit browser `Cache-Control: public, max-age=0, must-revalidate`, so Next's year-long `s-maxage` is suppressed rather than forwarded.

## 2. HTTP cache semantics that matter

### 2.1 Directive map

| Directive | Applies to | Meaning | What it does not do |
| --- | --- | --- | --- |
| `max-age=N` | All caches | Fresh for N seconds. | Does not force revalidation of stale copies. |
| `s-maxage=N` | Shared caches | Overrides `max-age` for shared caches; implies `proxy-revalidate`, so a shared cache must not serve stale without successful validation. Browsers ignore it. | Does not control the browser cache. On Cloudflare it disables `stale-while-revalidate`. |
| `must-revalidate` | All caches | Once stale, a cache must not reuse the response until it validates with the origin. A disconnected cache must return an error rather than stale bytes. | Does not prevent storing. It forbids stale reuse. |
| `no-cache` | All caches | May store, but must validate before every reuse. | Does not mean "do not store". |
| `no-store` | All caches | Must not store any part of the request or response. | Not a reliable privacy mechanism against a compromised cache. |
| `private` | Shared caches | A shared cache must not store the response; a browser may. | Does not make the response uncacheable in the browser. |
| `public` | All caches | Any cache may store the response even if it would otherwise be non-cacheable. | Does not set a lifetime. |
| `immutable` | All caches (RFC 8246) | The origin promises not to update the representation during the freshness lifetime; clients should skip conditional requests while fresh. | Does not apply after freshness expires. It is not a license to pin unhashed URLs. |
| `stale-while-revalidate=N` (RFC 5861) | All caches | After expiry, may serve stale for up to N seconds while revalidating asynchronously. | Does not guarantee revalidation; if no request arrives during the window, nothing is refreshed. |
| `stale-if-error=N` (RFC 5861) | All caches | On a 500/502/503/504 or network/DNS error, may serve stale for up to N seconds past expiry. | Does not cover 404; does not make the response fresher; does not trigger revalidation. |

`Expires` is the legacy equivalent of `max-age`; prefer `Cache-Control`. `Age` reports how long a response has been in a shared cache; it is the practical signal that an edge hit occurred. A 304 response must carry `Cache-Control`, `ETag`, `Vary` and the other headers that would have been sent on a 200, so the stored metadata stays correct.

### 2.2 ETag and 304 revalidation

Next generates an ETag for pages by default (`generateEtags: true`). A browser that has a stale HTML copy sends `If-None-Match`; Next compares it and returns `304 Not Modified` with no body when the representation is unchanged. RFC 9111 §4.3.3 says a 304 updates the stored response and lets the cache reuse it; §4.3.4 defines which stored responses are freshened. A 304 is the cheapest way to keep HTML fresh: it costs one round trip and a few hundred bytes of headers, not a full document.

Consequences:

- Do not disable ETags on HTML (`generateEtags: false`) unless the HTML is `no-store`. Without a validator, every revalidation downloads the full document.
- Do not strip `ETag` at the CDN. A CDN that revalidates with the origin needs the validator to get a 304 and refresh its stored copy cheaply.
- `immutable` suppresses conditional requests while fresh, which is why it is only appropriate for content-addressed URLs.

### 2.3 `Vary` and RSC request variants

`Vary` names the request headers that participated in selecting the representation. A cache may not reuse a stored response unless all nominated headers match. `Vary: *` makes a response uncacheable.

The App Router adds variability beyond the URL:

- `RSC: 1` asks for a React Server Component payload instead of HTML.
- `next-router-prefetch` marks a prefetch.
- `next-router-state-tree` describes the client's current router state for targeted segment updates.
- `next-router-segment-prefetch` names the segment being prefetched.
- `next-url` is used only for interception routes.

Next documents a `Vary` header for these fields, and also computes an `_rsc` query parameter: a hash of the relevant request header values. The query parameter is the portable cache key. Many CDNs either ignore `Vary` or require explicit configuration; `_rsc` works even when `Vary` does not. If a request arrives without the correct `_rsc`, Next responds with a 307 redirect to the URL with the correct hash (unless `experimental.validateRSCRequestHeaders` is disabled); the CDN should follow that redirect.

The practical rules for a CDN in front of this site:

1. Include the full query string in the cache key for HTML and RSC responses. Do not enable "ignore query string" for those paths.
2. Forward the `RSC` header unchanged. If it is stripped, the server returns HTML to a client router that expects an RSC payload.
3. Forward `next-router-prefetch` and preserve `_rsc` when it is present.
4. Preserve `Vary` if the CDN supports it; do not add `Vary: *`.
5. Do not normalize or reorder `_rsc` values; treat them as opaque.

The HTML and RSC representations of the same path must never share a cache entry. A CDN that caches by pathname alone will break client-side navigation, even if the HTML looks correct in a browser address bar.

### 2.4 `stale-while-revalidate` versus `stale-if-error`

They solve different failures:

- **SWR is a latency tool.** After the freshness lifetime expires, the cache serves the stale copy immediately and revalidates in the background. If the origin is slow, the visitor still gets an instant response. The window is measured from expiry; traffic is required to trigger the revalidation. After the window, the next request blocks normally.
- **SIE is an availability tool.** When validation returns 500/502/503/504 or the origin cannot be reached, the cache may serve the stale copy for up to N seconds past expiry. Without SIE, the error is forwarded. SIE does not revalidate and does not cover 404 — a missing file is a real 404, not an error to mask.

Both directives are prohibited when an explicit directive forbids stale serving: `must-revalidate`, `no-cache`, `proxy-revalidate`, or an applicable `s-maxage`. Cloudflare states this directly: `s-maxage` implies `proxy-revalidate` and disables `stale-while-revalidate`. That is why the edge policy uses `max-age=…` in `CDN-Cache-Control`, not `s-maxage=…`, when SWR is required.

For this site:

- HTML: `max-age=600` + `stale-while-revalidate=86400`. No SIE on HTML; a stale document is worse than an error page for a marketing site, and the browser revalidates.
- Unhashed media: `max-age=604800` + SWR 1 day + SIE 7 days. The media is not critical to navigation; the last good poster or clip is better than a broken band.
- Hashed assets: no SWR or SIE needed; `immutable` already avoids revalidation.

### 2.5 When `immutable` is safe

RFC 8246 defines `immutable` as a promise that the origin will not update the representation during the freshness lifetime. Clients should not issue conditional requests while the response is fresh; proxies should skip conditional revalidation unless the client explicitly asks. The mechanism is a form of soft pinning: if the promise is wrong, caches keep the wrong bytes with no way to discover the error until the freshness lifetime ends. RFC 8246 explicitly calls out cache-corruption amplification as a security consideration.

Safe cases:

- `/_next/static/*`: content hash in the filename; a changed byte produces a new URL.
- `/sites/kaplun/extras/*`, `/brand-mark/*`: the capture pipeline prefixes the filename with a SHA-1 and dimensions.
- A font filename that includes a version or content hash.

Unsafe cases:

- `/sites/kaplun/images/*`: descriptive filenames (`avatar-01.jpg`) that can be replaced in place.
- `/sites/kaplun/media/*`, `/sites/kaplun/video/*`: same.
- Fonts without a rename discipline: the current names are stable, so `immutable` is safe only if the team commits to renaming a file whenever its bytes change.
- Any HTML URL: the document changes at deploy time even though its path does not.

## 3. Next.js 16 behavior

### 3.1 Headers Next emits

Next 16.4.6 emits different cache headers by rendering strategy:

- Static page, no revalidation: `Cache-Control: s-maxage=31536000`.
- ISR page: `Cache-Control: s-maxage=<revalidate>, stale-while-revalidate=<expire - revalidate>` (the default `expire` is one year).
- Dynamic page, or a page that reads request-time APIs: `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`.
- Hashed static asset: `Cache-Control: public, max-age=31536000, immutable`.
- `next/image` optimizer output: `Cache-Control: public, max-age=<maxAge>, must-revalidate` and `Vary: Accept`; a static image import gets `public, max-age=315360000, immutable` (ten years). `maxAge` is the larger of the upstream `Cache-Control` max-age and `minimumCacheTTL` (default 14,400 seconds, four hours; this repo configures 2,678,400 seconds, 31 days).

The static-page value is deliberate: on Vercel, the edge cache is deployment-scoped, so a year is effectively "until the next deploy or eviction". It is not a browser cache directive; browsers ignore `s-maxage`.

### 3.2 `headers()` order and override points

`next.config.ts` `headers()` applies response headers by path. If two entries match the same path and set the same key, the last value wins. This is the ordering contract the config must preserve:

1. Put the broad `/:path*` rule first (security headers, and the HTML edge policy if it is global).
2. Put specific asset rules after it. Their `Cache-Control` and `CDN-Cache-Control` win for those paths.
3. Put the development `no-store` rule last so it wins in `next dev`.

Three implementation details from the installed 16.4.6 source matter:

- For pages and app routes, Next only sets its own `Cache-Control` if the response does not already have one. A `Cache-Control` coming from `headers()` therefore suppresses Next's `s-maxage` value. This is how a custom browser policy can win.
- For `/_next/static`, the static handler also only sets `public, max-age=31536000, immutable` if no `Cache-Control` is already present. A broad rule that sets `Cache-Control` on every path will therefore suppress the immutable header on hashed chunks unless a later `/_next/static` rule sets it back.
- For `/_next/image`, the optimizer calls `res.setHeader('Cache-Control', …)` unconditionally after routing. A `Cache-Control` in `next.config.ts` for `/_next/image` is overwritten. `CDN-Cache-Control` is not touched by the optimizer, so it survives and is the only reliable edge control there.

`CDN-Cache-Control` does not participate in Next's own cache; it only survives on the response for the edge.

### 3.3 CDN cache-key requirements

The minimum viable cache key for an App Router response is the full URL including `_rsc`, plus the `Vary` fields the CDN supports. For this site:

- HTML and RSC share a pathname, so the cache key must distinguish them. `_rsc` is the portable discriminator; `Vary: RSC` is a second line of defense.
- Prefetch variants are not user-specific, but they are router-state-specific on non-PPR routes. Treat each `_rsc` value as a separate cache entry.
- Static files can ignore query strings; Vercel already ignores query strings for static files. Do not apply that rule to HTML/RSC.
- A CDN that strips `_rsc` or ignores query strings must not cache HTML/RSC at all, or must bypass cache for requests carrying `RSC` or `next-router-prefetch`.

PPR changes the shape: a static prefetch on a PPR route is deterministic, and the `next-router-state-tree` header is not parsed for it. This site does not use PPR or Cache Components, so non-PPR behavior applies.

### 3.4 Why a year-long HTML `s-maxage` is Vercel-safe but generic-CDN-risky

Vercel's cache key includes the request method, URL, host, scheme, and the unique deployment URL. A new deployment is a new cache namespace. Promoting a new deployment does not serve the previous deployment's cached HTML; the previous deployment's cache is irrelevant to the new one. That is why Next's static-page default (`s-maxage=31536000`) is safe on Vercel: "one year" means "for the life of this deployment".

A generic CDN typically keys on host + path (and maybe query/Vary), not on a deployment identifier. The same HTML URL survives a deploy. A year-long shared TTL then means the edge can serve the previous deployment's document for up to a year unless someone purges it. The old document references old hashed chunks; once those chunks are evicted from the origin or the CDN, the page can 404 a script or style. Even when the old chunks survive, visitors see stale content and stale metadata.

Self-hosting has the same problem in a different place: `next start` itself does not cache the prerendered HTML for a year, but an nginx/CDN layer in front of it will honor `s-maxage` if it caches HTML. There is no deployment-scoped key unless the proxy is configured with one. Use the 600-second edge TTL, or rewrite the header at the proxy.

Cloudflare adds two platform-specific wrinkles:

- Cloudflare does not cache HTML by default (it caches by file extension, and HTML/JSON are excluded). A Cache Rule is required to make HTML eligible. If such a rule exists, Cloudflare will use the origin's TTL; without `CDN-Cache-Control`, that is Next's year-long `s-maxage`.
- Cloudflare treats `s-maxage` as `proxy-revalidate`, which disables `stale-while-revalidate`. A rule written as `s-maxage=600, stale-while-revalidate=86400` will not behave as intended on Cloudflare; `CDN-Cache-Control: max-age=600, stale-while-revalidate=86400` does.

### 3.5 The `/_next/image` exception

The optimizer is a route handler, not a static file. It chooses the output format from `Accept`, writes `Vary: Accept`, and sets `Cache-Control: public, max-age=<maxAge>, must-revalidate`. `maxAge` is the larger of the upstream image's `Cache-Control` and `minimumCacheTTL`. The configured `minimumCacheTTL` is 2678400 (31 days), so an image under `/sites/kaplun/images` gets `maxAge = 2678400`; the browser sees 31 days plus `must-revalidate`, and the edge mirrors 31 days plus a week of SWR. An upstream file with a longer TTL (for example a static image import with `max-age=315360000, immutable`) produces a longer optimizer `Cache-Control`.

`must-revalidate` forbids serving stale bytes, so it also disables browser-side SWR. That is fine: the browser should revalidate an optimized image; the edge is the layer that gets SWR. To give the edge a different lifetime, set `CDN-Cache-Control` for `/_next/image`. Setting `Cache-Control` there in `next.config.ts` has no effect because the optimizer overwrites it.

`images.formats` is configured as `["image/avif", "image/webp"]`, so the optimizer serves two variants. The CDN must include `Accept` in the cache key. Vercel already includes `Accept` and `Accept-Encoding` in its cache key by default. Cloudflare does not honor `Vary` by default; it needs a Vary Cache Rule or the "Vary for images" feature. A cache that ignores `Accept` can serve an AVIF response to a browser that only requested WebP/JPEG.

### 3.6 Draft Mode and the global-header hazard

The current config applies `CDN-Cache-Control` on `/:path*`, which includes every route. Today every route is static and `scripts/assert-static-output.mjs` fails the build if a dynamic route appears. That invariant is what makes the global rule safe. It is not a property of the header itself.

Next's Draft Mode sets `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` on the response and uses the `__prerender_bypass` cookie. A public `CDN-Cache-Control` on the same response overrides that `Cache-Control` at Vercel and Cloudflare, because both evaluate the targeted header first. The result can be a shared cache storing an editor's draft or preview HTML. The same hazard applies to any future route that reads cookies, headers, or a session.

Guard options, in order of preference:

1. Scope the HTML `CDN-Cache-Control` rule to the known static route set (the 47 paths from `ROUTES`) instead of `/:path*`.
2. Keep the global rule but add a later rule matching `__prerender_bypass` (and any preview/auth cookie) that sets `CDN-Cache-Control: private, no-store` and `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. Last match wins.
3. At the CDN, bypass cache for requests carrying the draft/preview cookie or an `Authorization` header.

Option 2 is a patch; option 1 removes the class of bug. If the site stays fully static, either works, but the route allowlist is easier to reason about.

## 4. This repo's asset classes

### 4.1 HTML and RSC

There are 50 static routes. `src/app/layout.tsx` renders the shell; each route is prerendered at build. `scripts/assert-static-output.mjs` asserts 50 routes, zero dynamic routes, and the presence of the sitemap, robots, manifest and OG body files.

The HTML edge policy is 10 minutes fresh plus one day of SWR. `Cache-Control` stays as Next emits it (`s-maxage=31536000`); a private cache ignores `s-maxage`, so the browser has no explicit freshness lifetime and falls back to validators and heuristic freshness. The edge override is what makes a deploy visible within 10 minutes without hammering the origin.

RSC/prefetch responses are generated from the same route and must use the same edge policy, but with `_rsc` in the key. A prefetch is not a page view; it should not be counted as an HTML cache hit in the hit-ratio calculation.

### 4.2 Hashed build output

`/_next/static/*` is content-hashed by the build. Next's static handler serves it with `public, max-age=31536000, immutable`. The edge should mirror that value. Do not override `Cache-Control` here unless the rule also restores the immutable value; a broad `Cache-Control: max-age=0` would otherwise suppress Next's header and force revalidation of every chunk.

The dev server is different: chunk URLs are stable across recompiles, and a cached chunk leaves an open tab on an old compile. The existing development rule (`no-store, max-age=0`) is correct and should stay last.

### 4.3 Fonts

There are three WOFF2 faces in `public/sites/kaplun/fonts`: Book, Medium, and SemiMono. `src/styles/design-system.css` declares all three with `font-display: swap`. `src/app/layout.tsx` preloads Book and Medium with `as: "font"`, `type: "font/woff2"`, and `crossOrigin: "anonymous"`. That matches the CORS-mode requirement for font preloads; a preload without the right `crossorigin` is fetched twice.

The one-year immutable policy is reasonable for fonts, with one condition: rename the file when its bytes change. The current filenames are unversioned. A font swap at the same path will be invisible to a browser that has the old file pinned for a year. If renaming is not acceptable, shorten the font TTL or add a version segment (`ABCWhyte-Book.v2.woff2`).

Do not preload SemiMono unless it is used in the first viewport. Preloading a font that is not needed competes with the LCP image and the critical CSS.

### 4.4 Captures and brand marks

`public/sites/kaplun/extras` contains 179 captured images and clips whose filenames begin with a SHA-1 and dimensions. `public/brand-mark` uses the same convention. These are safe for `immutable` because a changed file gets a new name. The invariant is the filename, not the directory: if an unhashed file is ever dropped into either directory, the one-year policy becomes unsafe for that file.

### 4.5 Images, media and video

`public/sites/kaplun/images` has 181 mostly JPEG files with descriptive names. `public/sites/kaplun/media` has posters and MP4s; `public/sites/kaplun/video` has `kaplun.mp4`. None of these names contain a content hash. They can be replaced in place during a content update, so `immutable` is wrong.

The 7-day fresh + 1-day SWR + 7-day SIE policy is a compromise: it keeps repeat views fast and survives an origin outage, while bounding how long a replaced asset can be stale. Optimized copies served through `/_next/image` are different: `minimumCacheTTL` is 31 days, so a replaced source can stay stale in the optimizer for a month. If a specific asset must update faster, change its filename and reference; do not lower the global TTL for everyone.

Video adds Range requests. The CDN must support `Range` and return `206 Partial Content` with `Content-Range`; it must not cache a partial response as if it were the full file. Both platforms support Range for cacheable media, but verify the 206 path after any CDN or cache-rule change. The existing `preload="none"` behavior for videos is correct: the poster is the LCP candidate, not the clip.

### 4.6 Open Graph image

`src/app/opengraph-image.tsx` is a static `ImageResponse` at `/opengraph-image` (1200×630 PNG). The root URL is not hashed, so it gets a one-day TTL plus seven days of SWR, not `immutable`. Social crawlers (Facebook, X, LinkedIn, Slack) cache the image on their own schedule; the HTTP header is a hint, not a guarantee. If the card must change immediately, the URL needs a version query or a new path.

### 4.7 Metadata files

- `sitemap.xml` is generated from `ROUTES`; it excludes `/partners` and uses `site.contentUpdatedAt` as `lastModified`.
- `robots.txt` is generated from `site.allowIndexing` and names AI/search crawlers explicitly.
- `manifest.webmanifest` is generated from `src/app/manifest.ts`.
- `llms.txt` is a static file in `public/llms.txt`.

All four are small and deploy-scoped. One hour of freshness plus one day of SWR is enough. Crawlers will not refetch faster than their own schedule, so a shorter TTL would not improve indexing; it would only increase origin traffic.

### 4.8 `public/_headers` is not the source of truth

`public/_headers` was a Cloudflare Workers static-assets convention. Vercel does not read it, and it was also a public file served at `/_headers`. The copy said "keep these cache policies in sync with next.config.ts", but it omitted media, video, OG, metadata and `_next/image`, and it described a worker-first HTML/RSC path that the marketing site no longer uses. It was removed so `next.config.ts` is the only source of truth.

It has been deleted. If a Workers static-assets deployment returns, generate it from the same constants as `next.config.ts`; do not let two header sources drift.

## 5. What this repo implements now

### 5.1 Constants in use

```ts
const HTML_BROWSER_CACHE = "public, max-age=0, must-revalidate";
const HTML_CDN_CACHE = "public, max-age=600, stale-while-revalidate=86400";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

const MEDIA_CACHE =
  "public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800";

const IMAGE_CACHE = "public, max-age=2678400, stale-while-revalidate=604800";
const OG_IMAGE_CACHE = "public, max-age=86400, stale-while-revalidate=604800";
const METADATA_CACHE = "public, max-age=3600, stale-while-revalidate=86400";
const ICON_CACHE = "public, max-age=604800, stale-while-revalidate=604800";
```

`IMAGE_CACHE` is the browser and edge value for `/_next/image`; the optimizer overwrites the browser `Cache-Control` with the same 31-day lifetime. HTML sets `Cache-Control: public, max-age=0, must-revalidate` plus `CDN-Cache-Control: HTML_CDN_CACHE`; Next's year-long `s-maxage` is suppressed.

### 5.2 Header rule order

1. `/:path*` security headers; HTML gets `Cache-Control: HTML_BROWSER_CACHE` and `CDN-Cache-Control: HTML_CDN_CACHE`.
2. Production `/_next/static/:path*`: both `Cache-Control` and `CDN-Cache-Control` are `IMMUTABLE_CACHE`; the later rule restores the immutable browser value after the global HTML `Cache-Control`.
3. Development `/_next/static/:path*`: `Cache-Control: no-store, max-age=0` and `CDN-Cache-Control: no-store`, last.
4. Fonts, extras, brand-mark: both headers `IMMUTABLE_CACHE`.
5. Images, media, video: both headers `MEDIA_CACHE`.
6. `/_next/image`: both headers `IMAGE_CACHE`. The optimizer overwrites the browser value with the same 31-day lifetime; the CDN header is the effective edge control.
7. `/opengraph-image`: both headers `OG_IMAGE_CACHE`.
8. `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`: both headers `METADATA_CACHE`.
9. `/favicon.ico`, `/icon.svg`: both headers `ICON_CACHE` if the current extra rule is kept (`public, max-age=604800, stale-while-revalidate=604800`).
10. Draft/preview guard, if the HTML rule is global: `has: [{ type: "cookie", key: "__prerender_bypass" }]` → `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`, `CDN-Cache-Control: private, no-store`.

The `has` cookie rule must come after the HTML rule; otherwise the HTML rule's public CDN policy wins.

If the marketing site is ever served through Cloudflare rather than Vercel, add a Cache Rule that makes HTML/RSC eligible for cache; otherwise Cloudflare returns `cf-cache-status: DYNAMIC` and the edge policy never runs. The rule must not ignore query strings, or it will collapse the `_rsc` variants.

### 5.3 Current state and residual gaps

- HTML: the final config sets both `Cache-Control: HTML_BROWSER_CACHE` (`public, max-age=0, must-revalidate`) and `CDN-Cache-Control: HTML_CDN_CACHE` (`600` + `86400` SWR). The browser revalidates every navigation via the ETag; the edge keeps a ten-minute copy. This keeps Next's `s-maxage` from being forwarded to browsers and avoids heuristic private caching.
- Live Vercel exception: `/robots.txt` returns `Cache-Control: public, max-age=14400, stale-while-revalidate=86400` from the platform while `CDN-Cache-Control` stays `public, max-age=3600, stale-while-revalidate=86400`. The metadata route's function header wins over `next.config.ts`; the one-hour CDN policy is effective and the four-hour browser copy is acceptable for a crawler file. `verify:cache` asserts the CDN header for this path and only the SWR token in the browser header.
- `/_next/static`: production sets both `Cache-Control` and `CDN-Cache-Control` to `IMMUTABLE_CACHE`, so the browser gets the explicit immutable value instead of inheriting the HTML policy; development sets both to `no-store`.
- `/_next/image`: current config sets both headers to `IMAGE_CACHE` (2678400 + 604800 SWR). The optimizer overwrites `Cache-Control` with `public, max-age=2678400, must-revalidate`; the `CDN-Cache-Control` is effective.
- `images`: current config sets `formats: ["image/avif", "image/webp"]` and `minimumCacheTTL: 2678400`; the optimizer is in the path for components that use `next/image`. This is a deliberate change from the earlier 7-day image target: 31 days is now the effective optimizer lifetime, and the stale-source exposure should be accepted explicitly or the TTL lowered.
- Images/media/video: current config already uses `MEDIA_CACHE` with SIE. Good.
- Fonts/extras/brand: current config already uses `IMMUTABLE_CACHE` for both headers. Good.
- OG and metadata: current config already uses the expected values. Good.
- `public/_headers`: removed. `next.config.ts` is the only host policy source for the Vercel-only marketing site.

### 5.4 Scope the HTML policy

The global `/:path*` HTML rule is safe only while all routes are static and Draft Mode is unused. The static assertion is the enforcement point. If either invariant changes, the global rule becomes a correctness/privacy bug because `CDN-Cache-Control` overrides `private`/`no-store`.

Preferred: generate the HTML `source` list from `ROUTES` (or a small allowlist of static marketing paths), so assets, icons, metadata and future dynamic routes are outside the rule by construction. Fallback: keep the global rule and add the draft guard plus a review check that no dynamic route is introduced.

## 6. What not to do

1. **Do not put `immutable` on `/sites/kaplun/images`, `/media` or `/video`.** The filenames are not content-hashed. A replacement at the same path would be pinned for a year, with no conditional request to discover the change. The same applies to fonts unless the team enforces rename-on-change.
2. **Do not leave a year-long HTML `s-maxage` in front of a generic CDN or self-hosted proxy.** Vercel's deployment-scoped cache key makes it safe there; a host+path cache does not. Use the 600-second `CDN-Cache-Control` policy, or rewrite the HTML TTL at the proxy.
3. **Do not register a service worker for the core marketing pages.** The update lifecycle keeps the old worker controlling open tabs; a cache-first HTML shell pins a deploy; a root-scoped worker also intercepts the dashboard paths on the same hostname. Details in §8.
4. **Do not disable ETags or strip validators.** HTML should revalidate to a 304, not redownload. `immutable` is the only case where skipping validators is correct.
5. **Do not apply a public CDN cache policy to HTML that can contain user-specific state.** `CDN-Cache-Control: public` overrides `private`/`no-store` at Vercel and Cloudflare. Draft Mode is the concrete example; any future cookie/header-reading route is the same bug.
6. **Do not write `s-maxage=…, stale-while-revalidate=…` for Cloudflare.** Cloudflare treats `s-maxage` as `proxy-revalidate`, which disables SWR. Use `CDN-Cache-Control: max-age=…, stale-while-revalidate=…`.
7. **Do not strip `_rsc`, `RSC`, or `next-router-prefetch` at the edge.** A cached HTML response served to an RSC request breaks client-side navigation. Do not enable "ignore query string" for HTML/RSC.
8. **Do not add `Vary: *`.** It makes responses uncacheable and is not a substitute for a proper `_rsc` key.
9. **Do not add `no-transform`.** It disables Brotli/gzip at Cloudflare and other transforming proxies. The site needs text compression.
10. **Do not expect `stale-if-error` to cover 404.** A missing image or video is not a 500/502/503/504; the 404 should be returned.
11. **Do not cache a partial video response as a full one.** Range/206 handling belongs to the CDN; verify `Content-Range` and `Accept-Ranges` after a CDN change.
12. **Do not preload every font or image.** Preload only the LCP font/image; excessive preloads compete for bandwidth and delay the actual LCP resource.

## 7. Compression, fonts, images, video and hints

### 7.1 Compression

Vercel automatically negotiates Brotli and gzip for text responses when the client sends `Accept-Encoding`; it compresses HTML, CSS, JavaScript, JSON, SVG, XML and similar types, and deliberately skips already-compressed media such as JPEG, PNG, WebP and MP4. Next's own `compress` option is gzip and applies to `next start`/custom servers; it is not the mechanism on Vercel.

Practical checks:

- `curl -sS -D - -o /dev/null -H 'Accept-Encoding: br' https://partners.kaplun.tech/partners` should show `content-encoding: br` (or `gzip` if the edge chooses gzip).
- `Content-Length`, when present, is the encoded length.
- CDNs normally add `Vary: Accept-Encoding` themselves; do not add a duplicate.
- Do not compress fonts, images or video. WOFF2, AVIF/WebP, JPEG and MP4 are already compressed; recompressing can increase bytes.
- On a self-hosted nginx, Brotli/gzip should be terminated at the proxy; leave Next's `compress` off if the proxy handles it.

### 7.2 Fonts

The current setup is already close to correct: three WOFF2 faces, `font-display: swap`, two preloads with `crossOrigin: "anonymous"`. Improvements, in order:

- Subset the faces to the characters actually used; a marketing site rarely needs a full Latin+Extended set.
- Preload only the Book and Medium faces used above the fold. Preload SemiMono only if it appears in the LCP viewport.
- If `swap` causes visible layout shift, add `size-adjust`, `ascent-override` and `descent-override` to the fallback `@font-face`, or use `font-display: optional` for non-critical faces. `swap` is still the right default for brand text.
- Keep the one-year immutable cache, with the rename-on-change condition from §4.3.

### 7.3 Images

Shared components now use `next/image` (brand quote band, case banners, FAQ section, role cards, study films and study hero), while the 21 captured bodies still render raw `<img>` markup. The optimizer is therefore in the path for part of the site, and `images.formats` is configured as `["image/avif", "image/webp"]` with a 31-day `minimumCacheTTL`.

- Keep AVIF first for browsers that accept it, with WebP as the fallback. AVIF typically compresses about 20% smaller than WebP but takes about 50% longer to encode; WebP is the safer default if encode time or cache storage becomes a problem.
- Add `srcset`/`sizes` and intrinsic `width`/`height` where the CSS aspect ratio allows. The architecture doc warns against adding fixed dimensions to absolutely positioned media without checking the CSS.
- Keep `loading="lazy"` below the fold; keep `fetchpriority="high"` on the LCP image only. The current captured markup already uses both high and low priorities in places; audit per route rather than adding more.
- For `next/image`, use the Next 16 `preload` prop (not the deprecated `priority`) and make sure the CDN keys `Accept`; the `/_next/image` optimizer emits AVIF/WebP variants from the same URL.

### 7.4 Video

The current pattern — `preload="none"` until activation, poster image first — is correct. For delivery:

- Serve MP4 with `Accept-Ranges: bytes`; the CDN must pass Range requests and cache 206 responses correctly.
- Cache the full file for seven days, with SWR/SIE as in the table. Do not use `immutable`.
- Keep posters on the image policy, not the video policy; a poster is an image and may be replaced independently.
- If a video is replaced, change its filename. A seven-day stale window is acceptable for a marketing clip, but a year is not.

### 7.5 Prefetch, Speculation Rules and 103 Early Hints

**Next prefetch.** `<Link>` prefetches in production when the link enters the viewport; static routes prefetch the full route. Hovering a link whose prefetch expired triggers another prefetch. Dense footer/listing links can set `prefetch={false}` if the prefetch volume distorts cache metrics or wastes bandwidth. Each prefetch is an RSC request with `_rsc`; it should be counted separately from HTML page views.

**Speculation Rules.** The API is Chromium-only in practice and targets document navigations, not subresources. `prefetch` is low-risk; `prerender` fetches and renders the page in an invisible tab, runs its JavaScript, and can fire analytics before activation. For this site:

- Do not prerender yet. The Next prefetch already covers the common navigation path, and prerendering a consent-gated analytics page can create phantom page views.
- If prefetch rules are added, use `Sec-Purpose: prefetch` on the server to distinguish speculative requests, and exclude `/partners`, auth, forms and any URL with side effects.
- Inline `<script type="speculationrules">` requires CSP allowance (`'inline-speculation-rules'`, a hash, or a nonce) in addition to the current `script-src`. The current policy has `'unsafe-inline'` but not the speculation-rules source; do not assume it works. An external `Speculation-Rules` JSON response avoids the inline-script CSP issue.

**103 Early Hints.** RFC 8297 lets an origin send an informational 103 with `Link: rel=preload` headers before the final response. It helps when the origin is slow to produce the final headers; for a static page served from an edge cache, the final response is already fast, so the benefit is small. Next 16 does not expose a supported 103 API in the installed docs; treat it as a reverse-proxy/edge feature. TTFB tooling may count 103 as the first byte; use `finalResponseHeadersStart` where available. Do not add it until TTFB is a measured problem.

## 8. Service workers

Recommendation: **do not add a service worker for the marketing site's core pages.**

Reasons specific to this deployment:

- **Stale shell across deploys.** A cache-first navigation handler serves the previous deploy's HTML. That HTML references old `/_next/static` chunks. If the chunks are evicted or the deployment is rolled back, the page breaks. A network-first handler avoids that but adds a service-worker startup cost to every navigation and still needs a fallback path.
- **Update lifecycle.** A new service worker installs but waits until all clients controlled by the old one are gone. Users with a tab open can stay on the old worker indefinitely. `skipWaiting()` shortens that but mixes old and new code in the same session, which is worse for a site with client islands and hydration.
- **Origin-scoped collision.** A worker registered at `/` controls every same-origin path, including the creator dashboard paths (`/app`, `/auth`, `/api`, `/health`) that Cloudflare routes on the same hostname. A `fetch` handler that intercepts navigations can serve the marketing shell to a dashboard URL or add a failure mode to auth. Even a pass-through handler adds risk for no benefit.
- **No offline requirement.** The marketing site is a content site, not an app. There is no install prompt, no offline editing, and no critical offline flow. The browser HTTP cache already covers repeat views.
- **Consent and analytics.** A service worker complicates the consent story: cached pages may be served without a fresh consent check, and prerender/service-worker interactions can fire analytics at the wrong time.

If a service worker is ever required, the constraints should be:

- Scope it to a dedicated path (for example `/offline/`), never `/`.
- Never precache HTML; cache only immutable assets.
- Use network-first for navigations, with an explicit offline fallback.
- Version cache names and delete old caches in `activate`; do not use `skipWaiting` without a reload/update UX.
- Exclude `/app`, `/auth`, `/api`, `/health`, `/partner`, `/merchant` and any auth or form path.
- Provide a kill switch (a feature flag or an empty worker that unregisters).
- Test a deploy with an open tab and a hard reload; verify that the old worker cannot serve the old HTML after the new deploy.

Next serves files under `/_next/static/service-worker/` with `Cache-Control: public, max-age=0, must-revalidate` and `Service-Worker-Allowed`; that is a Next internal convention, not a reason to add a worker.

## 9. Measurement and verification

### 9.1 Metrics

- **LCP**: p75 ≤ 2.5 s. LCP includes TTFB, so a cache miss on HTML and a late LCP image both show up here. Use CrUX/PageSpeed/web-vitals for field data; Lighthouse for lab diagnosis.
- **TTFB**: p75 ≤ 0.8 s as a rough guide. Compare `HIT` vs `MISS` on the same URL; a cache hit should be a small fraction of the miss. Use `curl -w '%{time_starttransfer}'` for a quick lab check, and RUM for the field.
- **Cache hit ratio**: per asset class, not site-wide. A high HTML hit ratio can hide a poor image ratio, and prefetch requests can inflate the denominator.
- **Repeat-view transfer size**: the second load of a page should transfer the HTML headers (304) and almost nothing else. If hashed chunks or fonts are re-downloaded, the cache policy or the `Vary` key is wrong.
- **Error rate**: 5xx during revalidation, and 404s on hashed chunks after a deploy. Both are cache/deploy symptoms.

### 9.2 Cache hit ratio

At the edge, use the platform header:

- Vercel: `x-vercel-cache` — `HIT`, `MISS`, `STALE`, `BYPASS`, `PRERENDER`, `REVALIDATED`.
- Cloudflare: `cf-cache-status` — `HIT`, `MISS`, `EXPIRED`, `STALE`, `REVALIDATED`, `UPDATING`, `BYPASS`, `DYNAMIC`.

The same status word means different things on the two platforms, so use two definitions:

```text
# Vercel
cache_served  = HIT + STALE + PRERENDER
origin_served = MISS + BYPASS + REVALIDATED

# Cloudflare
cache_served  = HIT + STALE + REVALIDATED + UPDATING
origin_served = MISS + EXPIRED + BYPASS + DYNAMIC
```

`STALE`/`UPDATING` are cache-served. On Vercel, `REVALIDATED` means the entry was deleted and regenerated in the foreground from the origin, so count it as origin work; on Cloudflare, `REVALIDATED` means the origin confirmed a 304 and the cached body was served, so count it as a hit. `PRERENDER` is static storage, effectively a hit. Compute this separately for HTML, RSC (`_rsc` present), `/_next/static`, images, media/video and metadata. Exclude bot/prefetch traffic if it distorts the product metric, but report it separately.

### 9.3 Header assertions

Use a preview or production deployment, not `next dev`. The dev server has no CDN and deliberately uses different headers.

| Class | Sample URL | Assert |
| --- | --- | --- |
| HTML | `/partners` (or a guide route) | `cache-control: s-maxage=31536000` (Next), `cdn-cache-control: public, max-age=600, stale-while-revalidate=86400`, `etag` present, `age` increasing on repeat if the platform sends it, `x-vercel-cache` `HIT`/`PRERENDER` |
| RSC | `/partners?_rsc=<hash>` | `content-type: text/x-component`, `_rsc` in the request URL, `vary` includes `rsc`/`next-router-prefetch` if Next emits it, `cdn-cache-control` same as HTML |
| Hashed chunk | `/_next/static/chunks/0cz1d0mv5g_q7.js` | `cache-control: public, max-age=31536000, immutable`, same `cdn-cache-control` |
| Font | `/sites/kaplun/fonts/ABCWhyte-Book.woff2` | `cache-control: public, max-age=31536000, immutable`, `content-type: font/woff2` |
| Image | `/sites/kaplun/images/avatar-01.jpg` | `cache-control: public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800`, same `cdn-cache-control` |
| Video | `/sites/kaplun/video/kaplun.mp4` (Range request) | `206`, `accept-ranges: bytes`, `content-range`, media cache policy |
| Optimized image | `/_next/image?url=%2Fsites%2Fkaplun%2Fimages%2Favatar-01.jpg&w=640&q=75` | `cache-control: public, max-age=2678400, must-revalidate`, `cdn-cache-control: public, max-age=2678400, stale-while-revalidate=604800`, `vary: Accept` |
| OG image | `/opengraph-image` | `cache-control: public, max-age=86400, stale-while-revalidate=604800`, `content-type: image/png` |
| Metadata | `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest` | `cache-control: public, max-age=3600, stale-while-revalidate=86400` |

The HTML row should show Next's `s-maxage=31536000` and the 600-second `cdn-cache-control`. If `cache-control` shows `max-age=0`, a browser override is in place; verify it is intentional. If `cdn-cache-control` is missing, the edge override is missing and the year-long `s-maxage` is exposed to URL-keyed caches.

### 9.4 curl recipe

```bash
BASE=https://partners.kaplun.tech

# HTML and general headers
curl -sS -D - -o /dev/null "$BASE/partners" \
  | grep -iE '^(HTTP/|cache-control|cdn-cache-control|vary|etag|age|x-vercel-cache)'

# Compression
curl -sS -D - -o /dev/null -H 'Accept-Encoding: br' "$BASE/partners" \
  | grep -iE '^(content-encoding|vary|content-length)'

# ETag -> 304
ETAG=$(curl -sS -D - -o /dev/null "$BASE/partners" | awk -F': ' 'tolower($1)=="etag"{print $2}' | tr -d '\r')
curl -sS -o /dev/null -w '%{http_code}\n' -H "If-None-Match: $ETAG" "$BASE/partners"

# TTFB
curl -sS -o /dev/null -w 'ttfb=%{time_starttransfer}s total=%{time_total}s bytes=%{size_download}\n' "$BASE/partners"

# RSC: a bare RSC request may 307 to the correct _rsc URL
curl -sS -D - -o /dev/null -H 'RSC: 1' "$BASE/partners" | grep -i '^location:'
curl -sS -L -D - -o /dev/null -H 'RSC: 1' "$BASE/partners" \
  | grep -iE '^(HTTP/|content-type|vary|cache-control|cdn-cache-control)'

# Hashed asset from the rendered HTML
ASSET=$(curl -sS "$BASE/partners" | grep -o '/_next/static/[^"]*\.js' | head -1)
curl -sS -D - -o /dev/null "$BASE$ASSET" \
  | grep -iE '^(cache-control|cdn-cache-control|age)'

# Image, video Range, OG, metadata
curl -sS -D - -o /dev/null "$BASE/sites/kaplun/images/avatar-01.jpg" \
  | grep -iE '^(cache-control|cdn-cache-control|age|etag)'
curl -sS -D - -o /dev/null -H 'Range: bytes=0-1023' "$BASE/sites/kaplun/video/kaplun.mp4" \
  | grep -iE '^(HTTP/|accept-ranges|content-range|cache-control)'
curl -sS -D - -o /dev/null "$BASE/opengraph-image" \
  | grep -iE '^(cache-control|cdn-cache-control|content-type)'
curl -sS -D - -o /dev/null "$BASE/sitemap.xml" \
  | grep -iE '^(cache-control|cdn-cache-control)'
```

`curl` does not send `Accept-Encoding` by default; use `--compressed` or the explicit header. `curl -I` sends `HEAD`; Next supports HEAD, but a CDN may treat it differently. Prefer `-D - -o /dev/null` with a GET for cache verification.

A browser/Node `fetch` check for the same headers:

```js
const res = await fetch("https://partners.kaplun.tech/partners", {
  cache: "no-store", // bypass the browser's own HTTP cache for this check
});
console.log(res.status, Object.fromEntries(res.headers));

const rsc = await fetch("https://partners.kaplun.tech/partners", {
  headers: { RSC: "1" },
  redirect: "follow",
});
console.log(rsc.status, rsc.headers.get("content-type"));
```

The `RSC` request should end at a `_rsc` URL and return `text/x-component`. A browser cannot set `Accept-Encoding` manually; use `curl` for the compression assertion.

### 9.5 Repeat-view transfer size

1. Open a new profile or clear the site cache; load the page; record the sum of `transferSize` for the document and subresources.
2. Reload without "Disable cache"; the document should be a 304 (a few hundred bytes of headers) and immutable assets should be memory/disk cache hits (`transferSize` 0 or near 0).
3. If fonts or chunks are re-downloaded, inspect `cache-control`, `age` and `vary`. A `Vary` mismatch or a wrong `max-age` is the usual cause.

```js
const nav = performance.getEntriesByType("navigation")[0];
const resources = performance.getEntriesByType("resource");
const bytes = [nav, ...resources].reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
console.log({ bytes });
```

`transferSize` is 0 for a memory-cache hit and small for a 304. All assets here are same-origin, so `Timing-Allow-Origin` is not a blocker.

### 9.6 RSC and prefetch cautions during verification

- Do not test RSC with a fabricated `_rsc`; let Next redirect and follow the `location`. A wrong hash is a 307, not a cache hit.
- Do not compare an RSC response's `cache-control` with HTML and conclude they differ; the policy is the same, but the content type and key differ.
- Do not strip `RSC` or `next-router-prefetch` in a proxy "just for testing"; that is the failure mode you are trying to catch.
- Do not count prefetch requests as page views. They are real cache traffic, but they are not navigation demand.

## 10. Decisions and open items

1. **Browser HTML policy.** The implementation sets `Cache-Control: public, max-age=0, must-revalidate` and `CDN-Cache-Control: HTML_CDN_CACHE`. The browser revalidates every navigation via the ETag; the edge keeps ten minutes fresh plus a day of SWR. Keep this pair together: adding the browser policy without the later immutable `/_next/static` rule would suppress Next's immutable header on hashed chunks.
2. **HTML rule scope.** Replace the global `/:path*` CDN policy with a static route allowlist, or keep it and add the `__prerender_bypass` guard. Recommendation: allowlist; the static assertion is a build-time invariant, not a runtime guarantee.
3. **`public/_headers`.** Deleted for the Vercel-only marketing site; `next.config.ts` is now the single source. If Workers static assets return, generate the file from the same constants.
4. **Service worker.** No. Revisit only if an offline requirement appears, and then scope it away from `/` and the dashboard paths.
5. **Speculation Rules.** No prerender. Prefetch only if a measured navigation problem remains after Next's built-in prefetch; update CSP before adding inline rules.

## 11. Sources

External sources, accessed 2026-12-02:

- RFC 9111, *HTTP Caching* — [§4.1 Vary](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1), [§4.2.4 serving stale](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.4), [§4.3.1 validation](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.1), [§4.3.3 validation response](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.3), [§5.2.2.1 max-age](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.1), [§5.2.2.2 must-revalidate](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.2), [§5.2.2.5 no-store](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.5), [§5.2.2.7 private](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.7), [§5.2.2.10 s-maxage](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.10).
- RFC 5861, *HTTP Cache-Control Extensions for Stale Content* — [§3 stale-while-revalidate](https://www.rfc-editor.org/rfc/rfc5861.html#section-3), [§4 stale-if-error](https://www.rfc-editor.org/rfc/rfc5861.html#section-4).
- RFC 8246, *HTTP Immutable Responses* — [§2 the immutable extension](https://www.rfc-editor.org/rfc/rfc8246.html#section-2).
- RFC 9213, *Targeted HTTP Cache Control* — [§3 CDN-Cache-Control](https://www.rfc-editor.org/rfc/rfc9213.html#section-3).
- RFC 8297, *An HTTP Status Code for Indicating Hints* — [§2 103 Early Hints](https://www.rfc-editor.org/rfc/rfc8297.html#section-2).
- RFC 9110, *HTTP Semantics* — [§8.8.3 ETag](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.3).
- Next.js, *Using a CDN with Next.js* — <https://nextjs.org/docs/app/guides/cdn-caching>.
- Next.js, *Self-hosting* — <https://nextjs.org/docs/app/guides/self-hosting>.
- Next.js, *headers config* — <https://nextjs.org/docs/app/api-reference/config/next-config-js/headers>.
- Next.js, *Image component* — <https://nextjs.org/docs/app/api-reference/components/image>.
- Next.js, *Link component* — <https://nextjs.org/docs/app/api-reference/components/link>.
- Next.js, *compress config* — <https://nextjs.org/docs/app/api-reference/config/next-config-js/compress>.
- Next.js, *Font component* — <https://nextjs.org/docs/app/api-reference/components/font>.
- Next.js, *generateEtags* — <https://nextjs.org/docs/app/api-reference/config/next-config-js/generateEtags>.
- Next.js, *Draft Mode* — <https://nextjs.org/docs/app/guides/draft-mode>.
- Next.js, *opengraph-image* — <https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image>.
- Vercel, *Cache-Control headers* — <https://vercel.com/docs/caching/cache-control-headers>.
- Vercel, *Vercel CDN Cache* — <https://vercel.com/docs/caching/cdn-cache>.
- Vercel, *Purging Vercel CDN Cache* (cache keys) — <https://vercel.com/docs/caching/cdn-cache/purge>.
- Vercel, *Cache status* — <https://vercel.com/docs/caching/cache-status>.
- Vercel, *CDN compression* — <https://vercel.com/docs/how-vercel-cdn-works/compression>.
- Cloudflare, *Default cache behavior* — <https://developers.cloudflare.com/cache/concepts/default-cache-behavior/>.
- Cloudflare, *Origin Cache Control* — <https://developers.cloudflare.com/cache/concepts/cache-control/>.
- Cloudflare, *CDN-Cache-Control* — <https://developers.cloudflare.com/cache/concepts/cdn-cache-control/>.
- Cloudflare, *Cache responses* — <https://developers.cloudflare.com/cache/concepts/cache-responses/>.
- Cloudflare, *Vary* — <https://developers.cloudflare.com/cache/concepts/vary/>.
- MDN, *ETag* — <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag>.
- MDN, *Vary* — <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary>.
- MDN, *Content-Encoding* — <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Encoding>.
- MDN, *font-display* — <https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display>.
- MDN, *fetchpriority* — <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority>.
- MDN, *Speculation Rules API* — <https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API>.
- web.dev, *Time to First Byte (TTFB)* — <https://web.dev/articles/ttfb>.
- web.dev, *Largest Contentful Paint (LCP)* — <https://web.dev/articles/lcp>.
- web.dev, *The service worker lifecycle* — <https://web.dev/articles/service-worker-lifecycle>.

Repo evidence, read 2026-12-02:

- [`next.config.ts`](../../next.config.ts) — current header constants and rule order.
- `public/_headers` — removed (retired Cloudflare Workers static-assets copy).
- [`scripts/assert-static-output.mjs`](../../scripts/assert-static-output.mjs) — 47-route / zero-dynamic assertion.
- [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md) — static route inventory and platform split.
- [`docs/DEPLOYMENT.md`](../DEPLOYMENT.md) — Vercel marketing site, Cloudflare dashboard paths.
