# RouteLifecycle — page runtime remounts per route

Status: complete. Files changed: `src/app/_runtime/site-runtime.tsx`,
`scripts/audit-client-nav.mjs`, this report (+ `RouteLifecycle/` evidence).
No files outside this list were edited.

## Root cause

`SiteRuntime` called every hook once with `useEffect([])`. App Router navigation
pushes through the router, which swaps `<main>` without unmounting the layout, so
`useReveal` had already run against the home DOM. The new page's headings never
got `.rv-in`, and `reveal.css` keeps every reveal target at `opacity: 0` until
that class arrives. Direct loads worked because the runtime mounted after the
subpage DOM existed.

## Change

`src/app/_runtime/site-runtime.tsx` now has two lifetimes:

- **Global** — `GlobalRuntime` calls `useLenisScroll()`, `useGroundTone()`,
  `useRouteScrollReset()` and `useScrollMemory()` and stays mounted across
  navigation, so one Lenis instance,
  one `.wire-ground-veil` and one `window.__groundTone` API exist for the
  session; `GroundTheme`'s route dependency still re-measures bands without
  recreating the veil. `SiteRuntime` sets `data-nav-ready` /
  `data-ground-ready` once.
- The form runtime is page-scoped from `PageEffects`; it binds a body-wide
  MutationObserver + drawer listener after commit and returns a cleanup, so a
  per-route remount does not stack observers.
  That observer already binds forms inserted by a client navigation, so
  one mount per committed route is both leak-free and functionally correct.
  Verified: after SPA navigation to `/for-creators`, submitting the empty
  creator form set `aria-invalid` on a field and did not navigate.
- **Page-scoped** — `PageShell` mounts `PageEffects`, which reads `usePathname()`
  and renders `<PageEffectsForRoute key={pathname} />`; home-only hooks mount in
  `HomeEffects`. These cover `useHeroCampaign`, `useConversations`,
  `useExperiments`, `useHomeMedia`, `useHomeInfo`, `useCounters`,
  `usePageBehaviours`, `useReveal`, `useStatReplay`, `useTrackCarousel`,
  `usePageObservers`, `useHashScroll`, plus the forms and brand-tab mounts. Keying by pathname unmounts the previous page's hooks
  and mounts new ones after React commits the new route DOM, so `useReveal`
  observes the new elements. Every page cleanup disconnects its
  IntersectionObservers and pauses its videos; the per-hook effects return
  their own cleanups, so repeat navigation cannot stack observers.
  `GlobalRuntime` lives in `SiteRuntime` at the layout, while page effects mount
  inside the page subtree, so a pathname update only re-renders the route
  subtree and never re-renders the document-lifetime mounts.

The reveal observers are created inside the keyed mount (after commit), and the
above-fold `requestAnimationFrame` path in `useReveal` runs in the same mount.

## Check (`scripts/audit-client-nav.mjs`)

Real UI clicks, no test-only escape hatches:

1. direct load `/` — asserts heading opacity > 0, first `.rv-word` opacity > 0
   where split, `.rv-in` > 0, main text > 20, one veil, ground API/tone,
   `html.lenis`, readiness flags;
2. hover the **Use Cases** menu, click **Drive Revenue**;
3. scroll to footer, click **All guides**;
4. browser **Back** to Drive Revenue;
5. direct load `/guides` (fresh document);
6. repeat SPA navigation — header logo back to `/`, then Use Cases → Drive
   Revenue — to prove remounts do not stack observers or a second veil.

Each stage re-asserts the same visibility/global-runtime invariants, plus
`no pageerror/console error` for the whole flow. Prints `ok  `/`FAIL` per check,
then `PASS` or `FAIL` with exit code 1.

Base URL: `CLIENT_NAV_BASE` env or `--base`; default
`http://127.0.0.1:3000` (the current dev port).

## Measured result

Before the split: every SPA stage printed `h1.op=0`, `rv=0` (direct loads
passed). After:

| stage | path | h1 opacity | first word | `.rv-in` | veil | ground API | lenis | errors |
|---|---|---|---|---|---|---|---|---|
| home (direct) | `/` | 1 | n/a (not split) | 5 | 1 | yes | yes | 0 |
| Use Cases → Drive Revenue (SPA) | `/use-cases/drive-revenue` | 1 | 1 | 6 | 1 | yes | yes | 0 |
| footer Guides (SPA) | `/guides` | 1 | 1 | 9 | 1 | yes | yes | 0 |
| Browser Back | `/use-cases/drive-revenue` | 1 | 1 | 43 (scroll restored to y=8180) | 1 | yes | yes | 0 |
| direct `/guides` | `/guides` | 1 | 1 | 9 | 1 | yes | yes | 0 |
| repeat SPA ×3 → Drive Revenue | `/use-cases/drive-revenue` | 1 | 1 | 6 | 1 | yes | yes | 0 |

Final `node scripts/audit-client-nav.mjs --base http://127.0.0.1:3000`: **PASS** (~9.7 s),
repeated three times with the same result.

Screenshots (1568×829) and raw states: `RouteLifecycle/states.json`,
`RouteLifecycle/01-home.png`, `02-use-cases-drive-revenue-spa.png`,
`03-guides-spa.png`, `04-drive-revenue-back.png`, `05-guides-direct.png`,
`06-repeat-nav.png`.

## Contract for other workstreams

- Any new page-level hook goes in `PageEffects` (or `HomeEffects` for home-only
  behaviour); it must return a cleanup and
  must tolerate being mounted once per route. Document-level mounts (the kind
  that own a body observer or a global listener) belong in `SiteRuntime` /
  `GlobalRuntime` instead.
- Global singletons (Lenis, ground veil/API, route scroll reset, scroll memory)
  stay mounted once; do not add another document-level listener
  without cleanup.
- Existing hooks' own dependency arrays are unchanged; keying only adds the
  route lifecycle around them. The form runtime mounts from `PageEffects` after
  commit and returns its cleanup.
- No CSS or shell changes were needed; reveal CSS and the inline fail-safe in
  `layout.tsx` are untouched.

## Remaining gaps

None observed for this bug. Direct loads, SPA pushes and Back all reveal the
new page; the only behavioural change is that page hooks now re-initialize on
route change, which is the intended source-equivalent lifecycle.
