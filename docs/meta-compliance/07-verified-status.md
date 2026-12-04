# 07 — Verified status and deployment runbook

**Date:** 2026-12-04. **Supersedes the status column in `00-gap-register.md`** (that register is the
09:20 UTC snapshot; this file records the post-fix verification). Not legal advice.

## 1. Verification results

### Marketing site (`/home/boxd/tano-clone`)

`npm run check` passed end to end:

| Gate               | Result                                     |
| ------------------ | ------------------------------------------ |
| `format:check`     | pass                                       |
| `content:check`    | pass (52 routes, manifest current)         |
| `content:validate` | pass                                       |
| `lint`             | pass                                       |
| `typecheck`        | pass                                       |
| `test`             | **169 passed** (10 files)                  |
| `build`            | pass                                       |
| `assert:static`    | **52 routes, 0 dynamic**, SEO endpoints OK |

New regression test: `src/app/_runtime/__tests__/forms-runtime.test.tsx` (2 passed) asserts the home
creator form is intercepted (no native GET) and the playbook gate uses the email-only enhancer.

Built HTML checks:

- `https://kaplun.tech/terms` content is present in `.next/server/app/terms.html`.
- `/privacy-policy` no longer contains “Gmail”; the Instagram/Meta section, retention table,
  subprocessors and `id="delete-your-data"` are present.
- Both lead forms render `method="post"`, so the no-JS path cannot put an email in the URL.

### Creator dashboard (`creator-dashboard/`)

| Gate                   | Result                                |
| ---------------------- | ------------------------------------- |
| `bun run typecheck`    | pass                                  |
| `bun run test`         | **129 passed** (24 files)             |
| `bun run test:worker`  | **831 passed** (35 files)             |
| `bun run lint`         | **0 errors**, 5 pre-existing warnings |
| `bun run build`        | pass                                  |
| `bun run format:check` | pass                                  |

Targeted confirmations:

- `worker/platform/auth/csrf.test.ts`: 13 passed, including both Meta callbacks.
- `worker/hono/app.test.ts`: 16 passed, including an Origin-less `POST /api/meta/data-deletion`
  reaching the handler (400 `Missing signed_request`, not 403) and the status route (400
  `Missing code`).
- Deletion identity, residual purge, legacy fallback, status recording and backfill tests are in
  the 801 worker tests.

## 2. What changed since the audits

| Area                       | Change                                                                                                                                                                                                                                                                                     | File                                                                                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Meta callback reachability | CSRF guard exempts `/api/meta/data-deletion` and `/api/meta/deauthorize`; handler verifies the HMAC                                                                                                                                                                                        | `worker/platform/auth/csrf.ts`, `csrf.test.ts`                                                                                                                                                                       |
| Deletion identity          | `instagram_accounts.meta_user_id` is captured from `debug_token` at Unified connect; lookup matches it first, then `ig_user_id`, never the Better Auth id                                                                                                                                  | `db/schema.ts`, `worker/routes/instagram.ts`, `worker/platform/db/postgres/instagram-store.ts`                                                                                                                       |
| Pre-0004 grants            | Bounded deletion-time `debug_token` fallback (200 accounts, batches of 10) plus `bun run db:backfill-meta-user-id` (`--apply` after dry-run)                                                                                                                                               | `worker/routes/meta.ts`, `scripts/backfill-meta-user-id.ts`                                                                                                                                                          |
| Deletion residuals         | Webhook events, postback claims and operational events are deleted for a matched workspace; the Valkey insights cache is purged best-effort; the same purge runs on UI disconnect                                                                                                          | `worker/instagram/purge.ts`, `worker/routes/instagram.ts`, `worker/routes/accounts.ts`                                                                                                                               |
| Deletion status            | `meta_deletion_requests` stores only a code hash, an HMAC of the Meta id, counts and timestamps; `GET /api/meta/data-deletion/status?code=` returns status/explanation; no-match never claims success                                                                                      | `worker/routes/meta.ts`, `db/migrations/0004_*`                                                                                                                                                                      |
| Postback claims            | New claims carry `workspace_id`/campaign id so tenant deletion removes them; legacy/unattributed claims expire after 30 days                                                                                                                                                               | `db/schema.ts`, `worker/delivery/claims.ts`, `worker/delivery/engine.ts`, `worker/platform/db/postgres/retention.ts`, `db/migrations/0005_*`                                                                         |
| DLQ PII                    | Dead-letter records keep routing metadata only; comment text, message bodies, IGSIDs and names are no longer copied to `operational_events`                                                                                                                                                | `worker/delivery/queue.ts`                                                                                                                                                                                           |
| API log redaction          | Hono's API logger strips query strings before console output, so invitation tokens, webhook verify tokens and deletion codes are not copied into application logs                                                                                                                          | `worker/hono/app.ts`                                                                                                                                                                                                 |
| Meta bulk deletion files   | `bun run db:meta-deletion-batch` reads a TXT/CSV of app-scoped ids, dry-runs by default, resolves indexed + legacy Unified grants, purges residuals/cache, deletes accounts, and writes a redacted report                                                                                  | `scripts/meta-deletion-batch.ts`, `worker/instagram/meta-accounts.ts`, `docs/DB_SCHEMA.md`                                                                                                                           |
| Public reports             | New campaigns are private by default in the Drizzle column, shared create schema, server validation, insert materializer and import path; migration `0006` flips existing `true` rows to `false`; public HTML/JSON labels the owner “Creator report” and never projects the workspace name | `db/schema.ts`, `shared/auto-reply/campaign.ts`, `worker/domain/auto-reply/validation.ts`, `worker/routes/auto-reply-campaigns.ts`, `worker/routes/public.ts`, `worker/reports/analytics.ts`, `db/migrations/0006_*` |
| Retention sweep            | Also deletes expired OAuth states, old `meta_deletion_requests` and old postback claims                                                                                                                                                                                                    | `worker/platform/db/postgres/retention.ts`                                                                                                                                                                           |
| Privacy policy             | Email-OTP-only sign-in; Instagram/Meta data, purposes, AI, legal basis, subprocessors, retention, deletion and Meta terms; false Gmail/social-login sections removed                                                                                                                       | `src/app/privacy-policy/_components/captured-body.tsx`, `src/content/pages/privacy-policy.json`                                                                                                                      |
| Terms                      | New `/terms` page, schema JSON, manifest entry, footer link                                                                                                                                                                                                                                | `src/app/terms/page.tsx`, `src/content/pages/terms.json`, `src/components/layout/footer.tsx`, `src/content/routes.ts`                                                                                                |
| Product legal UI           | Privacy/Terms/Data deletion links on sign-in and dashboard; deletion page reads `?code=` and shows status, counts and timestamps                                                                                                                                                           | `creator-dashboard/src/features/workspace/data-deletion-page.tsx`, `src/features/auth/components/sign-in-layout.tsx`, `src/app/layouts/dashboard-layout.tsx`                                                         |
| Messaging compliance       | Automated-experience disclosure on the first comment/DM message; durable opt-out suppression with `auto_reply_suppressions`; opt-out comments/DMs are recorded and no automated send follows                                                                                               | `worker/delivery/automated-messaging.ts`, `worker/delivery/engine.ts`, `db/migrations/0007_*`                                                                                                                        |
| Email forwarding           | `privacy@kaplun.tech` and `hello@kaplun.tech` forward to the verified Gmail destination; Nightmail remains the OTP sender and `reply.kaplun.tech` inbox                                                                                                                                    | Cloudflare Email Routing; `creator-dashboard/.env.example`                                                                                                                                                           |
| DPA pack                   | `08-dpa-evidence-pack.md` maps data, processors, security, deletion, AI and DPA/DUC questions with evidence status                                                                                                                                                                         | `docs/meta-compliance/08-dpa-evidence-pack.md`                                                                                                                                                                       |
| Docs                       | Retention table matches the sweep; schema doc covers 18 tables, migrations 0004–0007, `meta_user_id`, deletion requests and suppression                                                                                                                                                    | `creator-dashboard/docs/DB_SCHEMA.md`                                                                                                                                                                                |

## 3. Still blocking submission (cannot be closed by code in this repo)

| #   | Blocker                            | Why it blocks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Owner                     |
| --- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| B1  | **Brand/provenance authorisation** | User confirmed the site is Kaplun Pvt Limited. `README.md`/`AGENTS.md` now say Kaplun-owned production build. Keep written brand-owner authorisation for the Meta audit.                                                                                                                                                                                                                                                                                                                     | Brand owner + counsel     |
| B2  | **Controller identity**            | **Resolved 2026-12-04 — company records supplied.** The controller is **Kaplun**, a proprietorship of **Fenil Kapilbhai Nasariwala**, registered under Udyam **UDYAM-GJ-04-0097987** at 36, N.R. Park, Deesa, Banas Kantha, Gujarat 385535, India. Policy, terms, footer, JSON-LD, contact page and `llms` files publish it; `privacy@kaplun.tech` and `hello@kaplun.tech` forward to the registered Gmail `fenilmodi4820@gmail.com`. Fact sheet and surface map: `11-business-identity.md`. | Counsel + company records |
| B3  | **Deployment**                     | **Resolved for code:** marketing site, Worker and migrations `0004`–`0006` are live; the backfill is a no-op because there are no Instagram accounts. `privacy@` and `hello@` forwarding are live.                                                                                                                                                                                                                                                                                           | Release owner             |
| B4  | **Meta App Dashboard**             | Graph read on 2026-12-04: app name `Kaplun-mvp`; privacy URL correct; Terms URL is `https://kaplun.tech/terms-of-service` (404, must become `/terms`); app domains are `app.kaplun.tech` (must include `partners.kaplun.tech`). API writes are disabled for the app, so these are Dashboard edits. Also verify Login config, redirect URIs, webhook URL/token, permissions, business/app verification and DUC.                                                                               | App admin                 |
| B5  | **Reviewer kit and screencast**    | Email-OTP sign-in means the reviewer needs a mailbox or seeded session, a professional test account with media/comments/DMs, and a second commenter account.                                                                                                                                                                                                                                                                                                                                 | App admin + product       |
| B6  | **DPA/DUC evidence pack**          | Subprocessor contracts/SCCs, transfer map, security evidence, incident process, deletion evidence, AI disclosure.                                                                                                                                                                                                                                                                                                                                                                            | Security + counsel        |
| B7  | **Tech Provider classification**   | If Meta classifies the multi-tenant workspace product as a Tech Provider, Platform Terms §5.b adds client separation, a client list and flow-down.                                                                                                                                                                                                                                                                                                                                           | Counsel                   |

## 3.1 Live deployment status (2026-12-04)

- `https://kaplun.tech/terms` → 200, real Terms content. `/terms-of-service` → 308 to `/terms`, so the URL currently stored in Meta no longer 404s.
- `https://kaplun.tech/privacy-policy` → 200; the 2026-12-04 probe matched the pre-Udyam
  controller string “Kaplun Pvt Limited”. The build now publishes **Kaplun**, a proprietorship of
  Fenil Kapilbhai Nasariwala, with the Deesa address and Udyam **UDYAM-GJ-04-0097987**, plus the
  Instagram/Meta section, retention table, opt-out suppression, Google/Gmail mailbox,
  `privacy@kaplun.tech` and `id="delete-your-data"`. Redeploy before submitting.
- `https://partners.kaplun.tech/privacy-policy` → 308 to the marketing policy.
- `https://partners.kaplun.tech/data-deletion` → 200.
- Worker `/health` → 200, `database: "up"`.
- Live `POST /api/meta/data-deletion` and `/api/meta/deauthorize` without a signature → **400**
  (not 403); status route without a code → 400, unknown code → 404.
- Layerbase: migrations `0004`–`0007` applied. `instagram_accounts.meta_user_id`,
  `meta_deletion_requests` and `auto_reply_suppressions` exist;
  `auto_reply_campaigns.report_share_enabled` default is `false`. No Instagram accounts exist yet,
  so the `meta_user_id` backfill is a no-op.
- Cloudflare Email Routing is enabled for the apex; the Gmail destination is verified and
  `privacy@kaplun.tech` / `hello@kaplun.tech` forward to `fenilmodi4820@gmail.com`. Nightmail
  remains the OTP sender and already receives on `reply.kaplun.tech`.

## 4. Deploy and verify (in order)

1. **Marketing site**
   - Deploy the Next.js build to Vercel.
   - Verify `https://kaplun.tech/terms` returns 200 with real content.
   - Verify `https://kaplun.tech/privacy-policy#delete-your-data` resolves and contains the
     Instagram/Meta, retention, subprocessor and deletion sections.
   - Verify the footer shows Privacy, Terms, Data deletion.
2. **Database — before the Worker**
   - Apply migrations `0004`, `0005`, `0006` to Layerbase Postgres. The Worker code reads
     `meta_user_id` and `meta_deletion_requests`; deploying it first makes the callback fail.
   - `0006` also disables every existing public report; creators must re-enable sharing.
   - Run `bun run db:backfill-meta-user-id` (dry-run), review the count, then
     `bun run db:backfill-meta-user-id -- --apply`.
   - Confirm `instagram_accounts.meta_user_id` is populated for Unified grants and the new indexes
     exist.
3. **Worker**
   - Deploy `creator-dashboard` with `wrangler deploy`.
   - Verify `GET /health` is 200 with `database: "up"`.
   - Verify `POST /api/meta/data-deletion` with no `signed_request` returns **400** (not 403).
   - Verify `POST /api/meta/deauthorize` with no `signed_request` returns **400** (not 403).
   - Verify `GET /api/meta/data-deletion/status` with no code returns **400**; with an unknown code
     returns **404**.
   - Open `https://partners.kaplun.tech/data-deletion?code=<known-code>` and confirm the page shows
     the code, status, counts and explanation.
4. **Meta end-to-end**
   - Connect a real Unified account; confirm `meta_user_id` is stored and differs from `ig_user_id`.
   - Trigger a test deletion from Meta (or a signed request with the app secret); confirm the
     account, campaigns, logs, clicks, snapshots, webhook rows, claims and operational rows are
     gone, and the status page says `completed`.
   - Confirm a no-match request returns `no_match`, not a false success.
5. **App Dashboard**
   - Fill the fields in `06-submission-checklist.md` §1 and capture a screenshot per row.
   - Record the screencast and reviewer instructions from §2.
   - Complete business/app verification and the Data Use Checkup.
6. **Submit / appeal**
   - Use `06-submission-checklist.md` §3 as the appeal narrative if verification was rejected.
   - Do not claim “100% compliant”; state the controls and evidence that exist, and the residual
     items below.

## 5. Residual risk after these fixes

These remain open and must be disclosed or accepted, not silently marked done:

| ID        | Residual                                                                                                 | Severity | Note                                                                                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R-05      | No self-service “delete my workspace/history” control; email route only                                  | P1       | Meta accepts a clearly marked request route; the exact support runbook (residual tables, optional auth-user deletion, cache/blob purge) is in `creator-dashboard/docs/DB_SCHEMA.md`. |
| 04 P1-4   | A token expiry or `190` still deletes the account row and cascades campaigns/logs                        | P1       | Data-loss bug, not a Meta rule; fix by switching to `requires_reconnect` without deleting.                                                                                           |
| 03 P1-2   | Deauthorize clears the token and residuals but keeps campaigns/clicks/DM logs until their normal windows | P1       | Documented in the policy; counsel should confirm this is “stop use” rather than “delete”.                                                                                            |
| 03 P1-4   | Commenters/DM recipients have no access/erasure path; their ids/text sit in DM logs for 30 days          | P1       | Consider a suppression path and a shorter window.                                                                                                                                    |
| 03 P1-6   | Appwrite is legacy but may still hold blobs outside the deletion path                                    | P1       | Remove the Appwrite wiring or add blob deletion.                                                                                                                                     |
| R-07      | Follower snapshots are kept 1 year, above the DPA's 120-day benchmark                                    | P1       | Shorten, pre-aggregate irreversibly, or record a counsel-approved rationale.                                                                                                         |
| R-10/R-16 | Subprocessor contracts, SCCs and transfer map not captured                                               | P1       | Legal/security evidence, not code.                                                                                                                                                   |
| 04 P2-*   | Token-in-query, webhook freshness, verify-token compare, Graph rate limits, audit logs, security.txt     | P2       | Harden before scaling, not necessarily before review.                                                                                                                                |
| 03 P0-4   | Invitation tokens, the webhook verify token and deletion codes can reach request logs                    | P1       | Hono logger now strips query strings; confirm Cloudflare log export excludes query strings and set a short retention.                                                                |
| 03 P0-5   | Cloudflare Queue bodies carry comment/DM text and IGSIDs and cannot be erased on deletion                | P1       | Treat the queue as a transient processor; minimise job bodies or document the TTL in the DPA.                                                                                        |

## 6. Platform-path findings added by the expanded `01`

The late platform audit adds requirements that are configuration and product-evidence decisions, not
code defects:

- **One login path only.** Meta does not allow Facebook Login (Unified) and Instagram Login in the
  same app, and new apps cannot set up Instagram Login. Set `INSTAGRAM_AUTH_MODE=unified`, configure
  one Login configuration and review only that path. The second code path may remain for
  development, but it must not be presented as a second production login.
- **Business app, Business Verification, Tech Provider.** Unified Login puts the app in the Business
  portfolio; Meta's operational classification is Tech Provider. That adds business verification and,
  if confirmed, Platform Terms §5.b client separation, a client list and flow-down.
- **Creator portfolio onboarding.** Unified Login expects the creator to select an Instagram account
  assigned through a business portfolio. The product currently assumes an individual creator; the
  onboarding and reviewer instructions must explain how a creator gets that assignment.
- **Reviewer evidence.** At least one successful API call per permission within 30 days, one
  screencast per permission, a comments create/update/delete sequence (or a written partial-use
  justification), a messaging video with a second account, and a business_management dependency video.
- **Functional gaps for review.** Automated-message disclosure and opt-out suppression are now
  implemented. Self-service workspace deletion remains an email request with the documented
  runbook; `01 §7` treats that as a weaker but acceptable route.
- **Age representation.** Terms says 18+; the privacy policy now says the creator dashboard is 18+
  and the marketing site is not directed to under-13s. The previous 13-only privacy statement is
  gone.

## 7. Honest verdict

The code and legal pages now cover the deletion, retention, consent and disclosure mechanics Meta
tests. **Submission is still blocked by B2 and B4–B7**, chiefly controller/address confirmation,
App Dashboard access, the reviewer kit and the DPA/Tech Provider decisions. “100% aligned” cannot be certified from this repository alone; the
remaining legal, contractual and Meta-account steps need the brand owner, counsel and the app admin.
