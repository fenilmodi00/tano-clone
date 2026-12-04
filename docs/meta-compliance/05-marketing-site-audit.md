# 05 — Marketing-site audit for Meta submission readiness

Status: **NOT READY.** The marketing site is reachable and its consent runtime is genuinely
opt-in, but the privacy policy does not describe the Instagram product at all, the deletion
instructions URL does not satisfy Meta's callback contract, `/terms` is 404, and the repository
declares the site a clone/reference build of Kaplun while the deployed site presents itself as
Kaplun Limited. Details, evidence and remediation below.

Audit date: 2026-12-04. Repository: `/home/boxd/tano-clone`.

> **Update 2026-12-04 (business identity):** the controller is now **Kaplun**, a proprietorship of
> Fenil Kapilbhai Nasariwala, registered under Udyam **UDYAM-GJ-04-0097987** at 36, N.R. Park,
> Deesa, Banas Kantha, Gujarat 385535, India. The footer, policy, terms, JSON-LD, contact page and
> `llms` files publish it; see `11-business-identity.md`. Statements in this audit about "Kaplun
> Limited", 74 Margravine Gardens or a London registered office describe the pre-update copy.

## 0. Method and limits

- Static reading of the files named in the assignment, plus the product files needed to describe
  what the policy must cover (`creator-dashboard/worker/**`, `creator-dashboard/docs/**`).
- Live HTTP probes of `https://kaplun.tech` and `https://partners.kaplun.tech` on 2026-12-04
  (status codes, response headers, CSP, served HTML). No browser was driven; no cookie jar was
  observed end-to-end.
- **Not run:** `npm run check`, `npm run verify:consent`, Vitest, Playwright. Existing test and
  gate files are cited as _coverage that exists_, not as results.
- Claims about runtime behaviour are code-reading conclusions. Anything depending on deployment
  environment variables, vendor behaviour, or a mailbox/company registration is marked
  **UNVERIFIED**.
- This document is an audit, not legal advice. Items marked **[COUNSEL]** need a lawyer.

## 1. Provenance and impersonation risk (Meta-specific, read first)

This is not a content defect; it is a submission gate.

| Evidence                                                                                                                                                              | Location                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| “This is a **reference build**, not a deployment of Kaplun and not affiliated with Kaplun Limited. … do not publish the clone as Kaplun or use it for impersonation.” | `README.md:3`                                                                                                        |
| “# Kaplun clone — production rebuild”                                                                                                                                 | `AGENTS.md:13`                                                                                                       |
| “It is a reference build, not a deployment of Kaplun.”                                                                                                                | `AGENTS.md:17-18`                                                                                                    |
| `CLAUDE.md` is a one-line `@AGENTS.md` import, so the same statement governs agent work                                                                               | `CLAUDE.md:1`                                                                                                        |
| Capture pipeline regenerates page HTML/assets from the live source                                                                                                    | `docs/EVIDENCE.md:26-32`                                                                                             |
| Public repo named `tano-clone`, no description, created 2026-11-27                                                                                                    | `origin https://github.com/fenilmodi00/tano-clone.git`; GitHub API `/repos/fenilmodi00/tano-clone` (`private:false`) |
| Deployed marketing site                                                                                                                                               | `https://kaplun.tech` → HTTP 200                                                                                     |
| Deployed product                                                                                                                                                      | `https://partners.kaplun.tech` → 307 `/partners`                                                                     |
| Policy asserts the controller is “Kaplun Limited, 74 Margravine Gardens, London, England, W6 8RJ” and `privacy@kaplun.tech`                                           | `src/app/privacy-policy/_components/captured-body.tsx:190`, `:595-598`                                               |

Meta's own published expectation is explicit that the policy must belong to the submitting
business: “The privacy policy must be your own privacy policy, and not the policy of another
company,” and links must be live and crawler-accessible. Source: Meta, _Privacy Policy
Expectations_ (updated 2025-02-03), https://developers.facebook.com/docs/development/terms-and-policies/privacy-policy, accessed 2026-12-04. The same page quotes Platform Terms §4.a requiring an
“active, publicly available, easily accessible (including by our crawlers), and non-geoblocked
URL … disclosed in the privacy policy field in the settings of your App Dashboard.”

Consequences that follow from the evidence, not from opinion:

1. An app submitted under the Kaplun name by a party that the repository itself says is _not_
   Kaplun Limited is exposed to authenticity/impersonation review and to Platform Terms §4.a
   (“your own privacy policy”) at the same time.
2. The named controller cannot be corroborated from this repository. A Companies House search for
   “Kaplun Limited” at that address returned no matching company; the address surfaces as a
   residential property and a separate property-services company. **UNVERIFIED** — absence of a
   search hit is not proof of absence, and company/registration facts are outside this repo.
   **[COUNSEL]** and brand-owner confirmation required.
3. Two statements in the repo contradict each other: `README.md:3` says “not a deployment of
   Kaplun”, while `README.md:27` documents the Vercel production deployment to
   `https://kaplun.tech`. A reviewer who finds the repo sees both.

This audit does **not** resolve the question. It records that Meta submission cannot be signed off
until the brand owner authorises use of the name/domain and the controller identity in the policy
matches the entity that will own the Meta app. Treat as **P0-1**.

## 2. Tracking, analytics and marketing scripts actually loaded

### 2.1 What runs, when

All client code lives in `src/app/_runtime/consent-analytics.tsx`, mounted once in
`src/app/layout.tsx:142`. Nothing third-party is emitted in server HTML; the live homepage HTML
contains no `googletagmanager`, `connect.facebook.net`, `rb2b` or `vercel-scripts` reference
(probe of `https://kaplun.tech/`, 2026-12-04).

| Script                                                | Trigger                          | Consent gate                                                                               | Cookies it can set                                                              | Data sent                                                                          | Actually loaded today?                                                      |
| ----------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Vercel Web Analytics (`@vercel/analytics/next`)       | React mount on any route         | `analytics === true`; component returns `null` otherwise (`consent-analytics.tsx:434-440`) | None (cookieless; daily-rotating request hash per Vercel docs)                  | Same-origin `/_vercel/insights/*` pageview: path/route, referrer, request metadata | **Yes, after analytics consent.** `/_vercel/insights/script.js` → 200       |
| Vercel Speed Insights                                 | Same mount                       | Same                                                                                       | None                                                                            | Same-origin `/_vercel/speed-insights/vitals`: Core Web Vitals + URL/device         | **Yes, after analytics consent.** `/_vercel/speed-insights/script.js` → 200 |
| GA4 (`gtag/js?id=$NEXT_PUBLIC_GA_MEASUREMENT_ID`)     | `enableAnalytics()` (`:165`)     | `analytics === true`                                                                       | `_ga`, `_ga_<container>`; `cookie_expires: 34128000` s ≈ 13 months (`:176-183`) | GA4 page_view, client_id, referrer, device, IP-derived geo                         | **No.** Env var unset; live CSP has no `googletagmanager.com` source        |
| Google Ads (`gtag/js?id=$NEXT_PUBLIC_GOOGLE_ADS_ID`)  | `enableMarketing()` (`:231-248`) | `marketing === true`                                                                       | `_gcl_au` (and other `_gcl_*` when a click id is present)                       | Ads config + conversion pings to `googleadservices.com` / `doubleclick.net`        | **No.** Env var unset; CSP omits Ads origins                                |
| Meta Pixel (`connect.facebook.net/en_US/fbevents.js`) | `enableMetaPixel()` (`:208-217`) | `marketing === true`                                                                       | `_fbp`, `_fbc`                                                                  | `fbq('init',id)`, `consent grant`, `track PageView` (URL, referrer, `_fbp`)        | **No.** Env var unset; CSP omits `connect.facebook.net`                     |
| RB2B (URL from `NEXT_PUBLIC_RB2B_SCRIPT_URL`)         | `enableRb2b()` (`:219-229`)      | `marketing === true`                                                                       | `_reb2b*`                                                                       | Vendor-defined visitor/company identification                                      | **No.** Env var unset; CSP omits the RB2B origin                            |

Proof of “not loaded today”: the production CSP response is
`script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:` with no
third-party origins (probe of `https://kaplun.tech/`, 2026-12-04). The CSP is assembled at build
from the same `NEXT_PUBLIC_*` flags (`next.config.ts:39-93`), so an unset variable removes both the
script source and the CSP allowance. This is a coherent design, but it means the privacy policy's
vendor cookie table describes a configuration that is not deployed.

### 2.2 Consent gate mechanics (verified in code)

- Denied by default: `ConsentAnalytics` starts at `{analytics:false, marketing:false}` and never
  mounts vendor components while denied (`consent-analytics.tsx:338-440`).
- Google Consent Mode v2 defaults are pushed **before** any Google tag loads:
  `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` = `denied`;
  `functionality_storage`/`security_storage` = `granted`; `wait_for_update: 500`
  (`:40-44`, `:110-127`).
- GPC is enforced twice: at read/normalise time and at cookie-write time
  (`consent-analytics.tsx:63-70`, `src/lib/consent.ts:136`, `:142-147`).
- Withdrawal expires tag cookies (`_ga*`, `_gcl_au`, `_fbp`, `_fbc`, `_reb2b*`) and, for
  analytics, forces one reload so already-executed vendor code cannot keep collecting
  (`consent-analytics.tsx:294-302`, `:312-330`, `:395-405`).

### 2.3 Disclosed but not loaded / loaded but not disclosed

| Direction             | Item                                                                               | Evidence                                                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disclosed, not loaded | `_ga`, `_ga_<container-id>` (GA4)                                                  | table `captured-body.tsx:5-118`; GA env unset                                                                                                     |
| Disclosed, not loaded | `_gcl_au` (Google Ads)                                                             | same; Ads env unset                                                                                                                               |
| Disclosed, not loaded | `_fbp`, `_fbc` (Meta Pixel)                                                        | same; Pixel env unset                                                                                                                             |
| Disclosed, not loaded | 11 × `_reb2b*` rows                                                                | `captured-body.tsx:79-117`; RB2B env unset                                                                                                        |
| Disclosed, not loaded | “Vercel Analytics and Speed Insights … only run after analytics consent”           | `captured-body.tsx:333-336` — true, and they _do_ run when consent is given                                                                       |
| Loaded, not disclosed | `_gcl_aw`, `_gcl_dc` and other Google Ads click-id cookies, if Ads is ever enabled | `MARKETING_COOKIE_PATTERNS` only expires `_gcl_au` exactly (`consent-analytics.tsx:46`); the table lists only `_gcl_au`                           |
| Loaded, not disclosed | `_gid` cleanup pattern exists but GA4 does not normally set `_gid`                 | `consent-analytics.tsx:45` — defensive, not a real gap                                                                                            |
| Disclosed, **false**  | “The cookies below are first-party cookies set on this site.”                      | `captured-body.tsx:303-307`. In the deployed build none of the vendor cookies are set; the sentence is a claim about the deployment, not the code |
| Disclosed, **false**  | Facebook/Instagram/Twitter/LinkedIn login                                          | see §4                                                                                                                                            |

Net: over-disclosure of four vendors and under-disclosure of every cookie the product's own
Instagram integration would create (none — the product sets no advertising cookies). The table is
an accurate description of the _un-flagged_ integration set, not of production.

## 3. Forms on the site

No marketing route has a server action or route handler (`src/app/api` absent; no `"use server"`,
no `route.ts`), and no client code performs `fetch`, `sendBeacon` or `XMLHttpRequest`
(repo-wide grep). Every “success” is local UI state.

| #   | Where                                                                                                             | Fields collected                                                                                                                                                                                                                    | Submission path                                                                                                                                                                                                                                                                                                                                                                                                                         | Stored?                                                                                                                           | Policy covers it?                                                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | `/talk-to-us` (`src/app/talk-to-us/_components/captured-body.tsx:47`)                                             | name, email, brandWebsite, companyType, monthlyAdSpendBand, sellsPhysicalProducts, creatorActivity, role, phoneNumber (**optional**, fixed `+91` prefix displayed at `:313-326`), hearAboutUs, message (optional), consent (`:384`) | `preventDefault()` then a 450 ms timer and a local success panel (`src/app/_runtime/forms-runtime.ts:229-283`)                                                                                                                                                                                                                                                                                                                          | Nothing. No network call                                                                                                          | Partly. Policy lists email/name/phone (`captured-body.tsx:236-248`) but not brand website, ad-spend band, company type, creator activity, role, message, or “how did you hear about us” |
| F2  | Site-wide contact drawer, mounted by `MobileNav` in `layout.tsx:136` (`src/components/layout/mobile-nav.tsx:128`) | Same 14 fields, inc. consent (`:295`)                                                                                                                                                                                               | Same enhancer (`.wire-contact-form`) → local-only                                                                                                                                                                                                                                                                                                                                                                                       | Nothing                                                                                                                           | Same as F1                                                                                                                                                                              |
| F3  | `/` “Join as a creator” (`src/app/_home/captured-body.tsx:3534`, class `hp-creator-form`)                         | email, consent                                                                                                                                                                                                                      | **No handler at all.** `forms-runtime` only binds `.wire-contact-form, .hp-cl-form` (`forms-runtime.ts:470-476`, `:483`). With `noValidate` and no `method`, the browser performs a **native GET to the current URL**, producing `/?email=<address>&consent=on`                                                                                                                                                                         | Nothing persisted, but the email is placed in the URL query, browser history, `Referer` to same-site requests and CDN/server logs | Policy covers “email address”, but not the URL exposure                                                                                                                                 |
| F4  | `/for-creators` signup (`src/app/for-creators/_components/captured-body.tsx:2426`, `hp-cl-form`)                  | email, consent                                                                                                                                                                                                                      | `enhanceCreatorForm` → local success (`forms-runtime.ts:375-437`)                                                                                                                                                                                                                                                                                                                                                                       | Nothing                                                                                                                           | Covers email; no creator-waitlist/marketing-email disclosure                                                                                                                            |
| F5  | 5 × playbook gate (`src/app/playbooks/_components/playbook-template.tsx:73`)                                      | work email only                                                                                                                                                                                                                     | `<form action={page.route} method="post">`, but the class matches `.wire-contact-form`, so `enhanceTalkForm` intercepts. Its validator requires name, brandWebsite, companyType, spend, etc. (`src/lib/forms.ts:202-270`), which this form does not contain → **every submit fails validation with errors rendered nowhere** (`forms-runtime.ts:70-78` returns `null` host). With JS off it is a real POST to a prerendered route (405) | Nothing                                                                                                                           | No. Form promises “No spam. Unsubscribe any time.” (`playbook-template.tsx:81`) — the policy has no email-marketing/unsubscribe section                                                 |
| F6  | `/careers/<role>` apply drawer (`src/components/sections/apply-drawer.tsx:79`)                                    | full name, email, LinkedIn URL, CV **file upload**, CV link, free text                                                                                                                                                              | `preventDefault()` + `checkValidity()` + “Application received. We'll be in touch.” (`:40`) — a no-op; the file input is never read                                                                                                                                                                                                                                                                                                     | Nothing                                                                                                                           | No. Policy has no recruitment/CV section and no consent checkbox here                                                                                                                   |

Notes that matter for review:

- F3 is a live PII leak and a broken funnel at the same time; it is the only form whose submit
  touches the network.
- F5 is dead: the gate can never succeed, so the “free access” promise is never fulfilled.
- F6 tells the applicant their application was received when nothing was sent. Meta review does
  not test this, but it is a truthfulness defect on a page reviewers can reach.

## 4. Policy accuracy against the code

Policy file: `src/app/privacy-policy/_components/captured-body.tsx` (hardcoded; the JSON at
`src/content/pages/privacy-policy.json` holds only metadata and a duplicate hero/date). Product
facts are from `creator-dashboard/`.

| #   | Policy claim                                                                                                   | Where                                                                        | Verdict                                                        | Evidence                                                                                                                                                                                                                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | “Website — Kaplun, accessible from https://partners.kaplun.tech, including any subdomains”                     | `:220`                                                                       | **FALSE / misleading**                                         | The policy is served from `https://kaplun.tech/privacy-policy`; defining “Website” as the partner host while publishing on the apex host confuses which surface the policy governs                                                                                                                       |
| A2  | “The Company allows You to create an account and log in through: Facebook, Instagram, Twitter, LinkedIn”       | `:263-273`                                                                   | **FALSE**                                                      | Product auth is Better Auth **email OTP** only (`creator-dashboard/worker/platform/auth/better-auth.ts:24`, `:139`). Instagram is an account-link/data source, explicitly “not a login” (`creator-dashboard/docs/PRODUCT_POSITIONING.md:77`). No Twitter or LinkedIn login exists anywhere in either app |
| A3  | Google Sign-In / Gmail integration, “Full inbox access — reading, composing, sending”                          | `:481-536`                                                                   | **FALSE**                                                      | No Gmail, Google OAuth or `gmail` scope in either app (repo-wide grep). This is legacy boilerplate                                                                                                                                                                                                       |
| A4  | “We do not sell, rent or trade Google user data” etc.                                                          | `:491-509`                                                                   | **FALSE premise**                                              | No Google user data is obtained, so the section describes processing that never happens                                                                                                                                                                                                                  |
| A5  | RB2B pixel collects IP, browser, pages, time; US-only identity matching; opt-out via retention.com or privacy@ | `:355-378`                                                                   | **TRUE as code capability, UNVERIFIED as deployment**          | `enableRb2b()` exists (`consent-analytics.tsx:219-229`); RB2B env unset, CSP blocks the origin. Vendor behaviour/durations are vendor-controlled                                                                                                                                                         |
| A6  | GA4 and Google Ads cookies, consent-gated                                                                      | `:5-118`                                                                     | **Code TRUE, deployment FALSE**                                | `enableAnalytics()`/`enableMarketing()` gate correctly; env unset, CSP omits both origins                                                                                                                                                                                                                |
| A7  | Meta Pixel `_fbp`/`_fbc`, consent-gated                                                                        | `:5-118`, `:46`                                                              | **Code TRUE, deployment FALSE**                                | `enableMetaPixel()` (`:208-217`); pixel env unset                                                                                                                                                                                                                                                        |
| A8  | “We only set analytics and marketing Cookies once You have given consent through our cookie banner”            | `:298-302`                                                                   | **TRUE**                                                       | Consent gate above; `check-consent.mjs:83,97` asserts no tag script and no analytics/Meta cookie before a choice                                                                                                                                                                                         |
| A9  | “Where your browser sends a Global Privacy Control signal, marketing cookies stay off”                         | `:305-308`                                                                   | **TRUE**                                                       | `consent.ts:136`, `:142-147`; `consent-banner.tsx:89`, `:291`; test `consent-banner.test.tsx:226-236`                                                                                                                                                                                                    |
| A10 | Vercel Analytics/Speed Insights are cookieless, first-party, analytics-consent only                            | `:333-336`                                                                   | **TRUE**                                                       | `consent-analytics.tsx:434-440`; Vercel privacy page: “without using any third-party cookies … identified by a hash created from the incoming request” (https://vercel.com/docs/analytics/privacy-policy, accessed 2026-12-04)                                                                           |
| A11 | sessionStorage `app:scroll:<pathname>` on reload                                                               | `:336-340`                                                                   | **TRUE**                                                       | `src/lib/scroll.ts:2`, `src/hooks/use-scroll-memory.ts:13`, `layout.tsx:111-118`                                                                                                                                                                                                                         |
| A12 | “Our Service does not address anyone under 13”                                                                 | `:567-571`                                                                   | **UNVERIFIED**                                                 | No age gate or age field exists in the marketing site or the product; the claim is aspirational                                                                                                                                                                                                          |
| A13 | Retention: “only as long as necessary …” with no period                                                        | `:542-548`                                                                   | **TRUE but insufficient**                                      | Product has concrete windows: payloads nulled at 24 h, events deleted at 7 d, DM logs 30 d, link clicks 90 d, operational events 14 d, follower snapshots 1 y (`creator-dashboard/worker/platform/db/postgres/retention.ts:34-68`). The policy states none                                               |
| A14 | Transfers rely on UK IDTA / EU SCCs, “including to … RB2B”                                                     | `:552-560`                                                                   | **UNVERIFIED**                                                 | No DPA/SCC document in either repo                                                                                                                                                                                                                                                                       |
| A15 | Rights: access/correct/delete by emailing privacy@kaplun.tech                                                  | `:462-476`, `:589-599`                                                       | **UNVERIFIED (mailbox), TRUE (channel exists in policy text)** | No code path; mailbox existence and response SLA not provable from the repo                                                                                                                                                                                                                              |
| A16 | Contact: Kaplun Limited, 74 Margravine Gardens, London W6 8RJ                                                  | `:190`, `:595-598`                                                           | **RESOLVED 2026-12-04**                                        | Replaced with the Udyam-registered identity: Kaplun, proprietorship of Fenil Kapilbhai Nasariwala, 36, N.R. Park, Deesa, Banas Kantha, Gujarat 385535, India (UDYAM-GJ-04-0097987). See `11-business-identity.md`.                                                                                       |
| A17 | “Sharing … With Service Providers — to monitor and analyze … for payment processing”                           | `:400-441`                                                                   | **Partly FALSE**                                               | No payment processor or analytics providers are named; the product's actual subprocessors are absent (see §5)                                                                                                                                                                                            |
| A18 | Policy “Last updated”                                                                                          | `:127` says December 2, 2026; `privacy-policy.json:12` says November 9, 2026 | **FALSE (self-inconsistent)**                                  | Two sources disagree; the JSON copy is unused for rendering but ships in the repo and can leak into metadata work                                                                                                                                                                                        |

## 5. Coverage of the actual Meta product (Instagram)

The policy never uses the words Instagram data, insights, comments, messages, webhook, access
token, or Meta API. It contains one list entry “Instagram” under third-party logins
(`:269-272`) — the opposite of what the product does.

What the product actually processes (grounded in the repo):

| Data                                                                                                                                                                                                  | Where it lives / how long                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instagram professional account id, username, display name, provider (`instagram_login`/`unified`), granted `scopes`, token ciphertext (AES-256-GCM), expiry, webhook-subscribed flag, connecting user | `instagram_accounts` — `creator-dashboard/docs/INSTAGRAM_AUTH.md:178-197`; token never leaves the Worker (`:217-235`)                                             |
| Media + account insights (`reach`, `views`, `accounts_engaged`, `total_interactions`, `profile_links_taps`, likes/comments/saves/shares, 90-day comparison window)                                    | `docs/INSTAGRAM_AUTH.md:236-271`                                                                                                                                  |
| Webhook payloads (comments, messages, postbacks, seen)                                                                                                                                                | raw `payload` nulled at 24 h; event rows deleted at 7 d (`retention.ts:34-43`)                                                                                    |
| Auto-reply DM logs                                                                                                                                                                                    | 30 d (`retention.ts:45-49`)                                                                                                                                       |
| Tracked link clicks                                                                                                                                                                                   | 90 d (`retention.ts:50-54`)                                                                                                                                       |
| Operational events                                                                                                                                                                                    | 14 d (`retention.ts:55-59`)                                                                                                                                       |
| Follower snapshots                                                                                                                                                                                    | 1 y (`retention.ts:65-69`)                                                                                                                                        |
| Captions and Reel metadata sent to a Workers AI model for campaign proposals                                                                                                                          | `creator-dashboard/worker/routes/auto-reply-assistant.ts:97` (`env.AI`); model gets a bounded prompt and shortlist (`worker/domain/auto-reply/assistant.ts:4-12`) |
| Workspace membership (who can see the connected account)                                                                                                                                              | `creator-dashboard/docs/PRODUCT_POSITIONING.md:26-38`; invites via `invite/:token`                                                                                |
| Deletion callbacks                                                                                                                                                                                    | `/api/meta/data-deletion`, `/api/meta/deauthorize` (`creator-dashboard/worker/routes/meta.ts:120-152`)                                                            |

Exact missing sections in the policy (each required by Meta's _Privacy Policy Expectations_:
“what information do you collect”, “how you process … and the purpose”, “how can the user request
that their data be deleted”):

1. **Instagram data collected.** Account identifiers, profile fields, granted scopes, access
   token (encrypted), media/insight metrics, comments and direct messages, webhook metadata.
2. **Purposes per data type.** Insights display, comment replies, DM auto-replies, link tracking,
   AI campaign proposals. Nothing in the policy says any of this.
3. **Legal basis for the Meta grant** (contract/consent) and the fact that the grant is
   workspace-scoped, not personal.
4. **Sharing with workspace collaborators.** Members of the same workspace can see the connected
   account and its insights; the policy's “With other users … public areas” bullet (`:433-436`)
   does not describe this.
5. **Subprocessors.** Named today: RB2B only. Missing: Vercel (hosting/analytics), Cloudflare
   (Workers/Queues), Layerbase/Neon Postgres, Aiven Valkey, Appwrite Storage, Nightmail (OTP),
   Workers AI (model inference), Meta itself.
6. **Retention windows.** §A13 above. Meta expects accuracy, and the product has exact numbers.
7. **Deletion.** How to request deletion, what is deleted (account row, token, campaign logs,
   tracked links), what is kept, and the confirmation-code status page.
8. **AI processing.** That captions/message content may be sent to a model (Workers AI) to draft
   campaign proposals, and that the model cannot send DMs or fetch URLs
   (`worker/domain/auto-reply/assistant.ts:4-12`).
9. **International transfers for Meta data** specifically (Meta's US processing plus the
   product's own hosting regions).
10. **Children / minimum age for a professional Instagram account** — the product assumes the user
    controls a professional account; the policy's under-13 sentence is the only age statement.

## 6. Legal-route inventory and Meta's two required URLs

Probes on 2026-12-04:

| URL                                           | Status                                         | Notes                                                                                                                                                                     |
| --------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `https://kaplun.tech/privacy-policy`          | **200**                                        | SSR, `<title>Privacy Policy \| Kaplun</title>`, `robots: index, follow`, no `Set-Cookie`; robots.txt allows `*`. Crawler-accessible and not geo-blocked                   |
| `https://kaplun.tech/terms`                   | **404**                                        | Branded 404 (`Page not found \| Kaplun`). No `/terms` route exists (`src/app/terms` absent; `src/content/routes.ts:401` lists only `/privacy-policy` in the legal family) |
| `https://kaplun.tech/data-deletion`           | **404**                                        | No route                                                                                                                                                                  |
| `https://kaplun.tech/cookie-policy`           | **404**                                        | No route; the policy doubles as the cookie policy                                                                                                                         |
| `https://partners.kaplun.tech/privacy-policy` | **308** → `https://kaplun.tech/privacy-policy` | Redirect declared in `next.config.ts:168` (partner-host marketing redirects)                                                                                              |
| `https://partners.kaplun.tech/terms`          | **404**                                        | SPA fallthrough 404                                                                                                                                                       |
| `https://partners.kaplun.tech/data-deletion`  | **200**                                        | SPA shell only: 1,406 bytes, `<title>Creator Dashboard</title>`, `<div id="root"></div>`; no server-rendered deletion text                                                |
| `https://partners.kaplun.tech/partner/login`  | **302** → `/auth/sign-in`                      | Marketing header/footer “Log in” target (`header.tsx:346-347`, `footer.tsx:19`)                                                                                           |
| `https://partners.kaplun.tech/merchant/login` | **302** → `/auth/sign-in`                      | `/partners` chooser card (`src/content/pages/partners.json:24-33`)                                                                                                        |

Footer links:

- Marketing footer links: Privacy Policy, Cookie settings, © 2026 Kaplun Limited
  (`src/components/layout/footer.tsx:155-163`). No Terms, no data-deletion link, no contact page.
- Product footer: none. No `privacy`, `terms` or deletion link exists in
  `creator-dashboard/src/**` (repo-wide grep for “privacy” matches only a theme-provider comment).
  The only legal-shaped link in the product UI is the sign-in/manage-connection link on the
  deletion page (`data-deletion-page.tsx:35`).

Meta's requirements:

- **Privacy Policy URL** — required field; must be live, public, crawler-accessible, non-geoblocked,
  and disclose collection, purposes and deletion. Source: _Basic Settings_,
  https://developers.facebook.com/docs/development/create-an-app/app-dashboard/basic-settings,
  accessed 2026-12-04; _Privacy Policy Expectations_ (same URL as §1).
  → **Reachable: YES. Accurate: NO** (see §4–§5).
- **Data Deletion Instructions / Request URL** — “links to explicit instructions for your app
  users on how to delete their data … may be the relevant section in the application's Privacy
  Policy” (_Basic Settings_, same access date). The callback must return
  `{url, confirmation_code}` where the URL gives “a human-readable explanation of the status of
  their request, including a legitimate justification for any refusal to delete”. Source: _Data
  Deletion Request Callback_, https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback,
  accessed 2026-12-04.
  → **The callback returns the right JSON** (`worker/routes/meta.ts:146-150`) and the URL it
  returns is `/data-deletion?code=…`, but the page **never reads `code`** and renders nothing
  without JavaScript (`data-deletion-page.tsx:12-37`). A crawler or a human with JS off sees an
  empty shell titled “Creator Dashboard”. There is also no deletion instructions section in the
  privacy policy. **Reachable: technically. Accurate/sufficient: NO.**
- **Terms of Service URL** — required to switch the app to Live mode (_Basic Settings_, same
  access date). `/terms` is 404 on both hosts. **Missing.**

## 7. Consent quality

| Property              | Finding                                                                                                                                                                                                                                                                                                                  | Evidence                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Opt-in default        | Both optional categories default to `false`; no cookie and no tag before a choice                                                                                                                                                                                                                                        | `consent-analytics.tsx:35-38`, `:338-346`; `consent.ts:176-193`; `check-consent.mjs:83,97`                   |
| Reject-all parity     | Summary view shows `Reject` and `Accept` as identical components (same `data-variant="secondary"`, `data-size="md"`) side by side; preferences view orders `Reject all` → `Save choices` → `Accept all`                                                                                                                  | `consent-banner.tsx:246-252`, `:301-308`; test `consent-banner.test.tsx:81-89`                               |
| GPC                   | Marketing forced off at read, write and UI level; toggle disabled with explanatory copy; `Accept all` still stores `marketing:false` when GPC is set                                                                                                                                                                     | `consent.ts:136`, `:142-147`; `consent-banner.tsx:89`, `:291-296`; test `consent-banner.test.tsx:226-240`    |
| Withdrawal            | Re-choosing stores both denials, expires tag cookies, disables GA via `ga-disable-<id>`, revokes `fbq` consent, and reloads when a tag had loaded                                                                                                                                                                        | `consent-analytics.tsx:294-330`, `:395-405`; `check-consent.mjs:130-147`                                     |
| Re-open               | Footer “Cookie settings” and the policy's inline `[data-consent-open]` button both open preferences with stored values                                                                                                                                                                                                   | `footer.tsx:160-162`, `captured-body.tsx:343-345`, `consent-banner.tsx:140-155`; `check-consent.mjs:189-196` |
| JS disabled           | **No banner.** `ConsentBanner` returns `null` until `useEffect` sets `ready` (`consent-banner.tsx:82-83`, `:215`), so the region is absent from SSR and from a JS-off page. Nothing third-party loads without JS either, so no unconsented tracking occurs, but the user cannot choose or withdraw                       | `consent-banner.tsx:82-83`, `:215`                                                                           |
| Consent Mode defaults | v2 set before any Google tag: analytics/ad_storage/ad_user_data/ad_personalization denied, functionality/security granted, `wait_for_update:500`                                                                                                                                                                         | `consent-analytics.tsx:40-44`, `:110-127`; test `consent-analytics.test.tsx:149-160`                         |
| Consent Mode gaps     | `ads_data_redaction` and `url_passthrough` are not set (Google's EEA recommendation); `allow_google_signals:false` and `allow_ad_personalization_signals:false` are pinned in the GA4 config even when marketing consent grants `ad_user_data` — safe, but the two settings contradict the consent update they accompany | `consent-analytics.tsx:176-183`, `:231-238`                                                                  |
| `_fbp` handling       | Never set without marketing consent; expired on withdrawal via regex; no `fbclid` capture or stripping. With the pixel unconfigured, `_fbp` never exists                                                                                                                                                                 | `consent-analytics.tsx:46`, `:328`                                                                           |
| Consent record        | Versioned cookie `{v:1, necessary:true, analytics, marketing, updatedAt}` at `Path=/; Max-Age=15552000; SameSite=Lax`, `Secure` on HTTPS                                                                                                                                                                                 | `consent.ts:20-28`, `:100-113`                                                                               |
| Clear                 | `clearConsent()` exists and is tested but has **no caller** — there is no “forget my choice” control                                                                                                                                                                                                                     | `consent.ts:235-247`; no import outside `src/lib/consent.ts`                                                 |

Existing automated coverage (cited, not executed): `src/lib/__tests__/consent.test.ts`,
`src/app/_runtime/__tests__/consent-analytics.test.tsx`,
`src/components/layout/__tests__/consent-banner.test.tsx`, `scripts/check-consent.mjs`
(`npm run verify:consent`).

## 8. Gap table (prioritised)

| ID    | Pri | Gap                                                                                                                                  | Evidence                                                                                                                                | Remediation                                                                                                                                                                   |
| ----- | --- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0-1  | P0  | Site is declared a clone/reference build while deployed as Kaplun; controller identity unverifiable                                  | `README.md:3`, `AGENTS.md:13-18`, public `tano-clone` remote, live 200                                                                  | Decision + documentation: brand-owner authorisation for the name/domain, and a policy controller that matches the Meta app owner. **[COUNSEL]**. Do not submit until resolved |
| P0-2  | P0  | Privacy policy has zero Instagram/Meta coverage (data, purposes, sharing, retention, AI, deletion)                                   | `captured-body.tsx:481-536` is Google boilerplate; `:263-273` lists Instagram as a login                                                | Add the ten sections listed in §5, written against `docs/INSTAGRAM_AUTH.md:172-271` and `retention.ts:34-68`                                                                  |
| P0-3  | P0  | No data-deletion instructions URL; deletion page is an SSR-less shell that ignores `?code`                                           | `kaplun.tech/data-deletion` 404; `partners…/data-deletion` 200 but `<div id="root">`; `data-deletion-page.tsx:12-37`; `meta.ts:146-150` | Add “How to request deletion” to the policy; make the deletion page server-render (or a static page) and display the `code` with status text                                  |
| P0-4  | P0  | `/terms` 404 — Meta requires a Terms of Service URL to go Live                                                                       | live probe; `src/app/terms` absent; `routes.ts:401`                                                                                     | Add `/terms` route + `src/content/pages/terms.json`, regenerate `routes.ts` (`npm run content:manifest`)                                                                      |
| P0-5  | P0  | Home “Join as a creator” form is unbound → native GET leaks the email into the URL                                                   | `_home/captured-body.tsx:3534`; `forms-runtime.ts:470-476`                                                                              | Rename class to `hp-cl-form` (matches `enhanceCreatorForm`) or add an explicit submit handler                                                                                 |
| P0-6  | P0  | Policy asserts processing that does not exist (Gmail full-inbox AI access, social logins) — fails Meta's “accurate” requirement      | `captured-body.tsx:263-273`, `:481-536`                                                                                                 | Delete the Gmail/Google-user-data section and the social-login list; replace with email-OTP sign-in + workspace-scoped Instagram connection                                   |
| P1-1  | P1  | Cookie table discloses GA4/Ads/Meta/RB2B cookies that the deployed build cannot set, and omits `_gcl_aw`/`_gcl_dc` if Ads is enabled | live CSP; `captured-body.tsx:5-118`, `:303-307`; `consent-analytics.tsx:46`                                                             | Either enable the integrations and keep the table, or rewrite the table as “used when enabled” and extend `MARKETING_COOKIE_PATTERNS` to `/^_gcl_/`                           |
| P1-2  | P1  | No subprocessor list (only RB2B)                                                                                                     | `captured-body.tsx:400-441`                                                                                                             | Name Vercel, Cloudflare, Layerbase/Neon, Aiven, Appwrite, Nightmail, Workers AI, Meta with purpose + region                                                                   |
| P1-3  | P1  | Retention section has no periods                                                                                                     | `captured-body.tsx:542-548` vs `retention.ts:34-68`                                                                                     | Publish the table from §5, including 24 h / 7 d / 30 d / 90 d / 14 d / 1 y                                                                                                    |
| P1-4  | P1  | Product UI has no privacy/terms/deletion links                                                                                       | `creator-dashboard/src/**` grep; `sign-in-page.tsx` has none                                                                            | Add footer links on sign-in and dashboard to `https://kaplun.tech/privacy-policy` and `/data-deletion`                                                                        |
| P1-5  | P1  | Playbook gate form always fails validation; with JS off it POSTs email to a static route                                             | `playbook-template.tsx:73-82`; `forms.ts:202-270`; `forms-runtime.ts:70-78`                                                             | Give the gate its own handler/validator (email only) or remove `wire-contact-form` and implement a dedicated enhancer                                                         |
| P1-6  | P1  | “Website” is defined as `partners.kaplun.tech` while the policy is served from `kaplun.tech`                                         | `captured-body.tsx:220`                                                                                                                 | Define Website as `kaplun.tech` and Service as Website + creator dashboard                                                                                                    |
| P1-7  | P1  | Deletion page title is “Creator Dashboard” and it explains what was deleted, not how to request deletion                             | shell probe; `data-deletion-page.tsx:12-37`                                                                                             | Static/SSR page titled “Data deletion”, with request instructions, affected data, timelines and code display                                                                  |
| P1-8  | P1  | `_fbc`/`fbclid` handling is not disclosed (only `_fbp` purpose)                                                                      | `captured-body.tsx:33-46`; `consent-analytics.tsx:46`                                                                                   | Add a sentence covering click-id capture when the pixel is enabled                                                                                                            |
| P2-1  | P2  | Two “last updated” dates (Dec 2 in the component, Nov 9 in JSON)                                                                     | `captured-body.tsx:127`; `privacy-policy.json:12`                                                                                       | Keep one source; render the date from JSON metadata                                                                                                                           |
| P2-2  | P2  | Consent Mode lacks `ads_data_redaction` / `url_passthrough`                                                                          | `consent-analytics.tsx:110-127`                                                                                                         | Add both to the default command                                                                                                                                               |
| P2-3  | P2  | Under GPC, “Accept all” silently stores `marketing:false`                                                                            | `consent.ts:136`; `consent-banner.tsx:301-308`                                                                                          | Label the button “Accept all (marketing off — GPC)” or disable it consistently                                                                                                |
| P2-4  | P2  | Careers drawer claims “Application received” while sending nothing; no consent/privacy link                                          | `apply-drawer.tsx:40`, `:79-140`                                                                                                        | Add a demo disclaimer or wire a real endpoint + consent line                                                                                                                  |
| P2-5  | P2  | `clearConsent()` has no UI caller                                                                                                    | `consent.ts:235-247`                                                                                                                    | Add “Withdraw and forget my choice” to the preferences view                                                                                                                   |
| P2-6  | P2  | No banner at all with JS disabled                                                                                                    | `consent-banner.tsx:82-83`, `:215`                                                                                                      | Acceptable (no tags run), but add a `<noscript>` line stating that analytics/marketing stay off                                                                               |
| P2-7  | P2  | No `/cookie-policy`; the privacy policy doubles as one                                                                               | live 404                                                                                                                                | Optional; keep one canonical surface and link it from the banner (already done)                                                                                               |
| P2-8  | P2  | `_gid` cleanup regex is dead weight for GA4                                                                                          | `consent-analytics.tsx:45`                                                                                                              | Optional cleanup; harmless                                                                                                                                                    |
| P2-9  | P2  | CSP allows `script-src 'unsafe-inline'`                                                                                              | `next.config.ts:77`                                                                                                                     | Move the inline boot script to a hashed/nonce source if the review asks for hardening                                                                                         |
| P2-10 | P2  | `DB_SCHEMA.md` says event rows are kept 30 d; `retention.ts` deletes at 7 d                                                          | `creator-dashboard/docs/DB_SCHEMA.md:218` vs `retention.ts:41-43`                                                                       | Align the doc with the sweep before quoting either in the policy                                                                                                              |

## 9. Ordered remediation list (executable without re-auditing)

1. **Decide the provenance question (P0-1).** Obtain written brand-owner authorisation for
   `kaplun.tech` / “Kaplun Limited” and record the true controller entity for the Meta app. If it
   cannot be obtained, stop: do not submit the app. Update `README.md:3` and `AGENTS.md:13-18` to
   match whatever is decided; leaving “not a deployment of Kaplun” next to a live deployment is
   itself a review finding.
2. **Replace the policy's false sections (P0-6).** In
   `src/app/privacy-policy/_components/captured-body.tsx`: delete the Gmail/Google-user-data
   section (`:481-536`) and the social-login list (`:263-273`); state that sign-in is email OTP and
   that Instagram is connected as a workspace data source.
3. **Add the Instagram section (P0-2).** Ten subsections per §5, each with the concrete fact and
   its source (`docs/INSTAGRAM_AUTH.md:172-271`, `retention.ts:34-68`,
   `auto-reply-assistant.ts:97`). Include the subprocessor list (P1-2) and the retention table
   (P1-3) in the same edit.
4. **Add deletion instructions (P0-3).** New policy section “How to delete your data”: disconnect
   in Settings → Instagram accounts, workspace deletion, and the Meta callback path; state what is
   removed and the confirmation-code page. Then make
   `creator-dashboard/src/features/workspace/data-deletion-page.tsx` render a static/SSR page that
   reads `code` from the query string and shows it with status text; retitle it “Data deletion”.
5. **Create `/terms` (P0-4).** Add `src/app/terms/page.tsx` + `src/content/pages/terms.json` with
   `family: "legal"`, then `npm run content:manifest`. Add a footer link next to Privacy Policy
   (`footer.tsx:155-163`).
6. **Fix the home form (P0-5).** Change `className="hp-creator-form"` at
   `src/app/_home/captured-body.tsx:3534` to `hp-cl-form` (and update the CSS selectors at
   `src/styles/design-system.css:7325,7369,7990`), or add an explicit handler. Verify no submit
   navigates with `?email=`.
7. **Fix the playbook gate (P1-5).** Give `playbook-template.tsx:73` its own class and a minimal
   email-only enhancer, or drop `method="post"` and the `.wire-contact-form` class so the talk
   validator never sees it.
8. **Make the cookie table true (P1-1).** Either set the four `NEXT_PUBLIC_*` IDs in the production
   build and keep the table, or relabel the table (“cookies used when the integration is enabled”)
   and add `_gcl_aw`/`_gcl_dc`. Extend `MARKETING_COOKIE_PATTERNS` to `/^_gcl_/` either way.
9. **Add product-side legal links (P1-4).** Footer on `sign-in-page.tsx` and the dashboard nav
   pointing to `https://kaplun.tech/privacy-policy`, `https://kaplun.tech/terms`,
   `https://partners.kaplun.tech/data-deletion`.
10. **Consent polish (P2-2, P2-3, P2-5, P2-6).** Add `ads_data_redaction`/`url_passthrough`; make
    the GPC case explicit in the button label; wire `clearConsent()` into the preferences view; add
    the `<noscript>` sentence.
11. **Docs hygiene (P2-1, P2-10).** Render the “last updated” date from one source; align
    `DB_SCHEMA.md:218` with `retention.ts:41-43`.
12. **Re-run the gates after the edits** (owner: main agent): `npm run check`,
    `npm run verify:consent`, and a live re-probe of `/privacy-policy`, `/terms`,
    `/data-deletion` on both hosts.

## 10. Summary

1. **Verdict:** not submission-ready. The consent runtime is genuinely opt-in and well tested, but
   the policy is a Google-era template that never mentions Instagram, and the legal URLs Meta
   requires are either missing (`/terms`) or non-functional without JavaScript
   (`/data-deletion`).
2. **P0:** provenance/controller mismatch (clone declared in `README.md:3`, `AGENTS.md:13-18`);
   no Instagram data coverage; no usable deletion instructions; `/terms` 404; home form leaks email
   via native GET; policy asserts Gmail full-inbox AI access and social logins that do not exist.
3. **P1:** cookie table describes an un-deployed vendor set; no subprocessor list; no retention
   periods; product UI has no legal links; playbook gate always fails; “Website” misdefined; `_fbc`
   undisclosed.
4. **File:** `docs/meta-compliance/05-marketing-site-audit.md` (this file).
5. **Open questions:** Is the submitting party authorised by the brand owner, and which legal entity
   owns the Meta app? Does `privacy@kaplun.tech` exist and who monitors it? Will the four tracking
   integrations be enabled, or should the cookie table be rewritten as conditional? Which retention
   statement is authoritative — `retention.ts` (7 d for events) or `DB_SCHEMA.md` (30 d)?
