# 404 sheet (`tano.ai/gbsj`)

Captured 2026-12-04 from `https://www.tano.ai/gbsj` in Chromium at 1365×768,
390×844, 768×1024, 1280×600 and 1920×1080. The URL is unmatched on the source,
which returns `404` with a standalone page: no site header, footer or spectrum
rule, and a light ground.

## Route map

| Source                         | Local                            | Files                                                                 |
| ------------------------------ | -------------------------------- | --------------------------------------------------------------------- |
| any unmatched URL (e.g. `/gbsj`) | `global-not-found`               | `src/app/global-not-found.tsx`                                        |
| `notFound()` fallback          | `not-found`                      | `src/app/not-found.tsx`                                               |
| body                           | —                                | `src/components/sections/lost-page.tsx`                               |
| poseable mark                  | —                                | `src/components/sections/poseable-mark.tsx`                           |
| rules                          | —                                | `src/styles/lost.css` (imported from `src/app/globals.css`)           |

The global page renders its own `<html data-lost>` document, so it is light on
the first paint; the app's dark default never loads first. Other routes keep
their existing dark first paint. The 404 links are plain anchors because the
global page bypasses the app shell and cannot use the client router.

## Structure and measurements

1. `.hp-hero-glow` from the bottom edge, `data-tone="mark"`; height
   `min(70vh, 640px)`.
2. `.wire-lost-mark`: `width: min(26vh, 40vw, 220px)`, `margin-block: 16px 0`.
3. `.wire-lost-copy > h1.heading-md`: `404 — this page does not exist.`
4. `.wire-lost-ways`: 10 small secondary surface buttons, centred, 8px gaps,
   960px max width; wraps to 4 rows at 390px.

Main is `100svh`, `display:flex`, `gap:48px`, `padding:48px var(--page-margin)`,
centred. Copy/ways/mark are `z-index:1`; the glow is behind.

Buttons: Home, Drive Revenue, Creative Velocity, Case Studies, Guides, Compare,
Meta Muse, News, For Creators, Get started. All destinations exist in the local
app; Meta Muse keeps the `/guides#link-cards-gh-muse` anchor.

## Motion

Five arms are masked out of the solid mark. Dragging an arm rotates it around
`(115, 119.3)` in the viewBox; neighbours keep a 44° gap. A click that does not
move spins the mark off to the right (900ms) and back (1100ms), then resets the
arms. `prefers-reduced-motion` skips the spin and resets immediately.

## Verification

- Source/local pixel match with `scripts/compare-route.mjs` against
  `KAPLUN_SOURCE_ORIGIN=https://www.tano.ai`: static diff `0%` at widths
  390, 768, 1024, 1365 and 1920 (900px viewport height). Production overall
  diff `0%` at 390 and 1365; 1920 was `0.16%` in the animated glow only.
- Frozen-animation full-page diff at the captured sizes: **0 differing pixels**
  at 1365×768 and 390×844 (consent banner removed on both sides).
- CDP screencast of `/gbsj` in production: no dark frame; first rendered frame
  is the light `#fbf9f5` page.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`,
  `npm run assert:static` pass. `npm run assert:static` reports 52 routes, zero
  dynamic.
- Production checks: drag, click-spin, reduced-motion, consent reject, privacy
  link, and Home navigation all work; `/nope` returns `404` with the same page.
