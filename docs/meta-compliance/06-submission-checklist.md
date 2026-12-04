# 06 — Meta submission checklist and reviewer kit

**Date:** 2026-12-04. **Companion to:** `00-gap-register.md` and the expanded
`01-meta-platform-requirements.md`. This is an operator checklist, not legal advice. Read `00 §6`
first: this file only describes _how_ to fill and verify the gates, not whether the blockers are
cleared. The expanded `01 §7` is the 42-step ordered submission sequence, including the one-login-path
decision, Business app/Business Verification, Tech Provider classification, 30-day API evidence and
per-permission screencasts. Use this file for the Dashboard fields and reviewer hand-off.

**Label rule.** App Dashboard field names are written as cited by 01/02. Anything not cited there is
marked **[UNVERIFIED]** — confirm the exact label and location in the Dashboard before recording a
value. Do not put an invented label in a review form or appeal.

**Product base URLs used below:** marketing `https://kaplun.tech`; creator dashboard
`https://partners.kaplun.tech`; API origin equals the dashboard origin (`INSTAGRAM_AUTH.md:131,291`).

---

## 1. App Dashboard — field-by-field checklist

Record the value, who set it, and a screenshot for each row. A row without a screenshot is not done.

### 1.1 Identity

| Field                   | Value to set                                                                                                                                                                                 | Source / constraint                                                                                          | Status today              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------- |
| App name / display name | **Kaplun**; Graph currently returns `Kaplun-mvp`, so change it in the Dashboard. It must match the controller and the live policy.                                                           | `01 §2 #7`; Graph read 2026-12-04                                                                            | `blocked-user/legal`      |
| App category            | **Business app** using Unified Login, serving individual creators: analytics, inbox and creator-owned comment-to-DM automation. Not a Consumer app type, ad console, agency CRM or publisher | `01 §1.4`; category list/spec **[UNVERIFIED]**                                                               | `answered (Business app)` |
| App icon                | Brand-owned icon; no third-party logo                                                                                                                                                        | `01 §2 #7`; size/format spec **[UNVERIFIED]**                                                                | `blocked-user/legal`      |
| App mode                | Live only after §1.2–§1.4 are green                                                                                                                                                          | `01 §2 #1` (privacy, ToS and deletion URLs required to go Live; S12)                                         | `blocked-user/legal`      |
| Business verification   | Verify the business portfolio that owns the app                                                                                                                                              | `01 §2 #2`; Unified Login requires a Business app owned by a business portfolio (`INSTAGRAM_AUTH.md` step 1) | `blocked-user/legal`      |
| App verification        | Complete if the Dashboard requests it                                                                                                                                                        | `01 §2 #3`; not covered by 02/04/05 — **[UNVERIFIED]**                                                       | `blocked-user/legal`      |

### 1.2 Platform and login configuration

| Field                                            | Value to set                                                                                                                            | Source / constraint                                                                                 | Status today                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Platform / use case                              | Consumer creator tool; describe only the one login path production runs                                                                 | `01 §1.1`, `01 §1.3`. Exact Dashboard label **[UNVERIFIED]**                                        | `blocked-user/legal`                                                      |
| Login path                                       | `unified` (Facebook Login for Business) **or** `instagram_login` — not both                                                             | `01 §1.2`; `INSTAGRAM_AUTH.md` "Auth modes"; deployed mode **[UNVERIFIED]**                         | `blocked-user/legal`                                                      |
| Login configuration / `config_id` (Unified only) | The configuration whose scopes match the code's expected set                                                                            | `01 §2 #8`; `INSTAGRAM_AUTH.md` step 1–3                                                            | `blocked-user/legal`                                                      |
| Valid OAuth Redirect URIs                        | `https://partners.kaplun.tech/auth/instagram/callback` — byte-for-byte equal to `INSTAGRAM_REDIRECT_URI` and to the Login configuration | `INSTAGRAM_AUTH.md:287,314`; `04 §1.2`; redirect string is reused unchanged in authorize + exchange | `blocked-user/legal`; value must be confirmed against the deployed secret |
| App domains / Site URL                           | Currently `app.kaplun.tech` (dead DNS). Set `kaplun.tech` and `partners.kaplun.tech`; `app.kaplun.tech` is not the product origin.      | Graph read 2026-12-04                                                                               | `blocked-user/legal`                                                      |

### 1.3 Legal URLs

| Field                                | Value to set                                                                                            | Source / constraint                                                                                                    | Status today                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Privacy Policy URL                   | `https://kaplun.tech/privacy-policy`                                                                    | S1 §4.a; S12; `01 §2 #4`; must be crawler-accessible, non-geoblocked and the submitting business's own policy          | **Live 200**; Kaplun (Udyam UDYAM-GJ-04-0097987); Instagram/Meta/deletion sections; redeploy required |
| Terms of Service URL                 | `https://kaplun.tech/terms`; the Meta app still stores `/terms-of-service`, which now 308s to `/terms`  | S12 requires a ToS URL to go Live; `05 P0-4`                                                                           | **Live 200**; update the Dashboard value anyway                                                       |
| User Data Deletion instructions URL  | `https://kaplun.tech/privacy-policy#delete-your-data` — the live policy carries `id="delete-your-data"` | S12; `05 P0-3`                                                                                                         | **Live**                                                                                              |
| Data Deletion Request URL (callback) | `https://partners.kaplun.tech/api/meta/data-deletion` — POST, HTTPS, returns `{url, confirmation_code}` | S11; `meta.ts:281-345`; CSRF exemption `csrf.ts:18-25`                                                                 | **Live**; no-signature probe returns 400, not 403                                                     |
| Deauthorize callback URL             | `https://partners.kaplun.tech/api/meta/deauthorize`                                                     | `02 §3.3`: the current primary doc could not be located; whether this Dashboard field still exists is **[UNVERIFIED]** | Handler `in-progress`; field existence **[UNVERIFIED]**                                               |

**Callback acceptance.** Both callbacks must accept an Origin-less, `Sec-Fetch-Site`-less POST from
Meta (`04 P0-2`). A browser-shaped request test is not sufficient; exercise them server-to-server
through the Hono app.

### 1.4 Webhooks

| Field                | Value to set                                                                                                                                                               | Source / constraint                                                              | Status today                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------- |
| Webhook callback URL | `https://partners.kaplun.tech/api/webhooks/instagram`                                                                                                                      | `INSTAGRAM_AUTH.md:318`; route registered at `worker/hono/app.ts:62`             | `fixed-in-tree`; registration **[UNVERIFIED]** |
| Verify token         | The exact value of the Worker secret `WEBHOOK_VERIFY_TOKEN`                                                                                                                | `INSTAGRAM_AUTH.md:319`; `worker/env.ts:40`; handshake at `webhooks.ts` GET path | `blocked-user/legal` (secret value must match) |
| Subscribed fields    | The event types the handler supports: comments, messages, messaging postbacks and read/seen events (`04 §3`). Exact Dashboard field names are **[UNVERIFIED]** in 01/02/04 | `04 §3`; handler paths in `worker/routes/webhooks.ts`                            | `blocked-user/legal`                           |

### 1.5 Permissions and justifications

Submit only the path production runs. Mark conditional scopes as conditional; do not claim a scope
the code does not rely on.

| Permission (Unified / Instagram Login)                             | Justification to write                                                                                                    | Visible feature the reviewer must see                                                                    |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `instagram_basic` / `instagram_business_basic`                     | Identify the professional account the creator connects and show its username/avatar in Settings and the dashboard header  | Consent screen → `/app` header avatar/username and Settings → Instagram accounts                         |
| `instagram_manage_comments` / `instagram_business_manage_comments` | Match a creator-owned campaign keyword on comments and post the configured public reply or send the configured DM         | Campaign → comment from a second account → reply/DM → delivery log                                       |
| `instagram_manage_messages` / `instagram_business_manage_messages` | Read and send messages in the creator's own inbox and run creator-configured comment-to-DM automation                     | Inbox list/thread, send a reply, show the automated DM and its log                                       |
| `instagram_manage_insights` / `instagram_business_manage_insights` | Display reach, views, interactions, demographics and the 90-day comparison for the connected account                      | `/app` analytics with metrics named and the 90-day estimate label                                        |
| `business_management` (Unified only)                               | Resolve the business and list assigned Instagram accounts so the creator can choose the account to connect                | Account-selection step after consent. Include only if the Login configuration uses it — **[UNVERIFIED]** |
| `pages_show_list` (Unified, conditional)                           | Messaging webhooks when the IG account's Page is not shared. Include only if the Dashboard requires it — **[UNVERIFIED]** | Webhook delivery evidence; otherwise omit                                                                |

**Restricted-data note.** Profile and messaging are Restricted Platform Data (`02 §5.2`, S3). The
necessity explanation must be visible in the policy and on the connect screen, not only in the
review form (`R-09`).

**Do not request:** publishing, ads, pages (unless the conditional scope above is required), or
hashtag permissions. The current request set is already narrow (`04 §1.1`); keep it that way.

---

## 2. App Review reviewer kit

### 2.1 Accounts and access

| Item                          | What to prepare                                                                                      | Why                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| App-role Facebook account     | An account with a role on the Meta app, able to log in to the reviewer environment                   | `INSTAGRAM_AUTH.md` step 6; Unified has no test users (`01 §2 #11`) |
| Instagram Tester invite       | Invite the reviewer's professional account as an Instagram Tester and have it accepted before review | `INSTAGRAM_AUTH.md` step 6                                          |
| Professional test account     | An Instagram professional account with media, insights, comments and at least one conversation       | Reviewers must see real analytics/inbox                             |
| Mailbox the reviewer can read | The email-OTP inbox for the test account, or a seeded session; sign-in is email OTP only             | `01 §2 #11`; `04 P0-2` context                                      |
| Second commenter account      | A separate account to leave the keyword comment                                                      | Demonstrates comment-to-DM                                          |
| Instruction sheet             | One page: URLs, credentials location, click path, expected result per permission                     | Reduces "reviewer cannot sign in" rejections (`01 §4`)              |

**Do not ship credentials in the repository or the screencast.** Put them in the review notes /
secure handoff, and rotate them after review.

### 2.2 Exact click path to connect Instagram

Verified against the SPA routes (`creator-dashboard/src/app/routes.tsx:40-41,140-160`); UI labels may
differ slightly — record the screenshot you actually see.

1. Open `https://partners.kaplun.tech/auth/sign-in`.
2. Enter the test account email; retrieve the six-digit one-time passcode from the mailbox; submit.
3. Land on `/app` (dashboard index).
4. Open `/app/settings` → **Instagram accounts** card.
5. Choose **Connect Instagram**.
6. Consent screen: approve the exact scopes listed in §1.5. For **Unified**, also complete the
   `me/assigned_instagram_accounts` account-selection step; for **Instagram Login**, the consent is
   on `instagram.com`.
7. Meta redirects to `https://partners.kaplun.tech/auth/instagram/callback?code=…&state=…`; the
   Worker exchanges the code and returns to `/app`.
8. Expected: header avatar + username; Settings shows the connected account; `/app` analytics load;
   `/app/instagram` lists media.

If step 7 ends in an error: capture the Worker log line (no token) and the Meta error code; do not
retry blindly, because the state is single-use (`instagram-store.ts:509-526`).

### 2.3 What each permission demonstrates

| Segment                                | Action                                                                   | Reviewer-visible outcome                                        |
| -------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Profile (`instagram_basic`)            | Connect, return to `/app`, open Settings                                 | Avatar, username, account card; disconnect control              |
| Insights (`instagram_manage_insights`) | Open `/app` analytics; switch 30/90 days                                 | Reach, views, interactions, demographics; 90-day estimate label |
| Comments (`instagram_manage_comments`) | Create a campaign with a unique keyword; comment from the second account | Public reply or DM is sent; delivery row appears in logs        |
| Messages (`instagram_manage_messages`) | Open inbox, open a thread, send a reply; show the automated DM           | Thread updates at Meta; DM log shows the automation             |
| Business management (conditional)      | Show the account-selection step                                          | The creator chooses the correct professional account            |

### 2.4 Screencast shot list (60–120 seconds)

One continuous recording, no cuts that hide a step; cursor visible; narration or captions naming
what is being demonstrated.

| Time                 | Shot                                                                                  | Must be visible                                  |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 0:00–0:10            | App name and URL in the browser; sign-in page                                         | The reviewer recognises the submitted app        |
| 0:10–0:25            | Email OTP sign-in → `/app`                                                            | The reviewer's own path works                    |
| 0:25–0:45            | Settings → Instagram accounts → Connect → Meta consent → callback → `/app` header     | Consent screen, scopes, returned avatar/username |
| 0:45–1:00            | `/app` analytics, 30-day and 90-day views                                             | Named metrics + estimate label                   |
| 1:00–1:20            | Campaign creation with a unique keyword; second account comments; DM arrives; log row | The permission's outcome, not just the UI        |
| 1:20–1:35            | Inbox thread, send a reply, show the automated DM                                     | Messaging read + write                           |
| 1:35–2:00 (optional) | Draft with AI and the automated-chat notice                                           | AI is a draft only; the notice is visible        |

If the cap is 120 s, merge the analytics and inbox shots; never drop the consent screen or the
comment→DM outcome — those prove the two Restricted permissions.

### 2.5 Expected reviewer-visible outcome

- Reviewer signs in without a password and lands on a populated dashboard.
- Reviewer connects the tester account and sees profile, insights, media.
- Reviewer triggers a comment and observes the configured reply/DM plus a log row.
- Reviewer opens the inbox, sends a message, and sees an automated reply marked as automated.
- Reviewer can open the privacy policy, terms and data-deletion page from the product footer.
- Reviewer follows the deletion URL returned by the callback and sees the confirmation code and a
  status explanation (`05 P0-3`).

---

## 3. Appeal narrative template (verification rejection)

Use only after the underlying defect is fixed and deployed. An appeal that argues with the reviewer
without a change is usually rejected again. Replace bracketed fields; keep it under one page plus
links.

> **Subject:** Appeal — [app name], app ID [id] — verification rejection on [date]
>
> **What happened.** On [date] the app was rejected for [verbatim rejection reason]. The reviewer's
> message was: "[quote]". We are not disputing that the build they saw had this problem.
>
> **What changed.** [One paragraph per rejection reason, in the reviewer's order.]
>
> 1. [Reason] — [code/doc change], shipped on [date] in [commit/PR or deploy id]. The live behaviour
>    is now [describe observable change].
> 2. [Reason] — [change]. Evidence: [URL / screenshot].
>
> **Evidence.**
>
> - App: [URL]
> - Privacy policy: https://kaplun.tech/privacy-policy (live, crawler-accessible)
> - Terms: https://kaplun.tech/terms
> - Data deletion: https://kaplun.tech/privacy-policy#[deletion-section] and
>   https://partners.kaplun.tech/data-deletion
> - Deletion callback: https://partners.kaplun.tech/api/meta/data-deletion (documented request and
>   response in [link])
> - Reviewer kit: [test account + instruction sheet location]
> - Screencast: [60–120 s link]
>
> **Entity and authorisation.** The app is operated by [legal entity], which owns the Meta app and
> the domain; [authorisation reference]. The privacy policy names the same controller.
>
> **Request.** Please re-review the current build against the evidence above. If a specific item is
> still failing, please state the screen and step so we can reproduce it exactly.

**Rules for the appeal.**

- Quote the rejection verbatim; do not paraphrase it into something easier to answer.
- Link only artefacts that are live at appeal time (`00 §6`); a 404 in the appeal is worse than no
  link.
- Do not claim "fixed" for an `in-progress` item. The appeal is a factual statement.
- Do not include user data or tokens in screenshots; redact emails and handles where they are not
  the reviewer's test account.
- If the rejection is provenance/impersonation (`05 P0-1`), the appeal must carry the brand-owner
  authorisation and the controller decision. No wording fixes an entity mismatch.

---

## 4. DPA / DUC evidence pack checklist

Build this as a versioned folder (not in this repository unless the owner wants it there). Every
answer should point to a file, screenshot or live URL. Sources: `02 §4.2-§4.3`, `R-15`-`R-23`,
`R-10`-`R-12`.

### 4.1 Data map

- [ ] Data-flow diagram matching `02 §8` and `04 §5.2`: collection → purpose → storage → retention →
      deletion → third parties.
- [ ] Table inventory: `instagram_accounts`, `auto_reply_campaigns`, `auto_reply_tracked_links`,
      `auto_reply_link_clicks`, `auto_reply_dm_logs`, `auto_reply_postback_deliveries`,
      `instagram_webhook_events`, `operational_events`, `follower_snapshots`,
      `meta_deletion_requests`, Valkey `ig:insights:v4:*`, auth tables.
- [ ] Identity map: IG professional account id vs Meta app-scoped user id vs Better Auth user id
      (`04 P0-1`); state that `meta_user_id` is stored only to match deletion requests.
- [ ] Hosting regions: Cloudflare Workers/Queues/Workers AI, Layerbase/Neon Postgres, Aiven Valkey,
      Appwrite (if retained), Nightmail (OTP, not Platform Data), Meta.

### 4.2 Retention table

- [ ] One authoritative table generated from `retention.ts:5-7,33-69`, not from `DB_SCHEMA.md`
      (`R-08`).
- [ ] Rows: raw webhook payload 24 h; webhook events 7 d; DM logs 30 d; link clicks 90 d;
      operational events 14 d; follower snapshots 1 y (or the shorter period chosen for `R-07`);
      deletion-request status 90 d (`meta.ts:28-30`); Valkey insights 30 min TTL.
- [ ] Justification for any window above 120 days, signed by counsel (`R-07`).
- [ ] Deletion clock semantics: what "promptly" means, and the residual tail.

### 4.3 Subprocessors

- [ ] List with purpose, data categories, region and contract reference for: Cloudflare (Workers,
      Queues, Workers AI), Layerbase/Neon, Aiven, Appwrite (only if it holds Platform Data),
      Nightmail, Meta, RB2B (marketing only).
- [ ] Signed DPA / SCC / UK Addendum where required; direction-only use clause; flow-down
      (`R-10`, S1 §5.a; S9 3.1-4.c).
- [ ] Workers AI entry: model/provider name, zero-retention/no-training statement, and the fact that
      prompts carry captions/links only (`R-12`).
- [ ] Decision to remove unused Appwrite bucket wiring if it holds no Platform Data.

### 4.4 Security controls (DPA 3.1-7 to 3.1-23)

- [ ] Encryption at rest (Postgres; token envelope AES-256-GCM, `crypto.ts:62-133`) and in transit
      (TLS ≥ 1.2; Cloudflare termination).
- [ ] Token custody evidence: no token in SPA bundle/responses (`04 §2`, `R-25`); screenshot of the
      secret store with values redacted.
- [ ] MFA on email, GitHub, CI, Cloudflare, database, SSH (`R-17`).
- [ ] Vulnerability testing within 12 months (`R-18`); public vulnerability reporting channel
      (`R-21`).
- [ ] Audit logging ≥ 30 d with review ≤ 7 d (`R-19`); note `operational_events` is 14 d and is not
      a security log.
- [ ] Access review within 12 months (`S9 3.1-16`); patching/Dependabot evidence (`3.1-17`).
- [ ] Certification answer: no SOC 2/ISO 27001 in evidence (`R-20`); supply compensating controls.
- [ ] Incident process including Meta notification (`R-23`, S1 §6.b.i).

### 4.5 Deletion evidence

- [ ] Screenshots of each route: in-product disconnect, workspace deletion, Meta callback, status
      page with a real code (`R-05`, `05 P0-3`).
- [ ] Before/after row counts for the three SET NULL tables and the Valkey key (`R-04`).
- [ ] Unified test where the Facebook user id differs from the IG professional id (`04 P0-1`).
- [ ] Meta 21-day ID-list / 60-day download handling: run
      `bun run db:meta-deletion-batch -- <file>` (dry-run), review the report, then add `--apply`;
      keep the redacted report for 90 days (`creator-dashboard/docs/DB_SCHEMA.md`).
- [ ] Statement of what is _not_ deleted (e.g. the creator's login, which is not Platform Data).

### 4.6 AI disclosure

- [ ] What is sent: chat text, up to 10 numbered Reel candidates, captions clipped to 280 chars,
      current draft fields; **not** comments, DMs, ids, demographics or token
      (`auto-reply-assistant.ts:109-176`; `assistant.ts:97-175`).
- [ ] Provider settings: `skipCache: true`, `collectLog: false`, no persisted transcript
      (`provider.ts:38-44`).
- [ ] Contract/DPA coverage for Workers AI (`R-10`).
- [ ] Policy disclosure live (`R-12`); no training on Platform Data.

### 4.7 DUC (separate from the DPA)

- [ ] Permission-by-permission evidence matching §1.5 and §2.3.
- [ ] Screencast and reviewer kit stored with the submission.
- [ ] Owner and annual renewal date recorded (`R-24`). DUC is required before Live with advanced
      access; the DPA is notification-driven with 60 days (`02 §4.1`).

---

## 5. Go-live gate sequence with rollback

Order matters: do not switch the app Live before the URLs and callbacks are verified, and do not
deploy the Worker migration before the marketing pages that link to it.

### 5.1 Pre-flight (no production change)

1. **Freeze the diff.** Record commit SHA for marketing and the Worker deploy id; `creator-dashboard`
   is untracked, so archive the deployed bundle or tag the build.
2. **Verify locally / in preview:** `npm run check` (format, content manifest, validation, lint,
   typecheck, tests, build, static assertion) and the Worker suite, including the CSRF and Meta
   callback tests (`04 P0-2`, `05 P0-4`).
3. **Check the content manifest:** `/terms` present, route count matches
   `scripts/assert-static-output.mjs` (52), no stale `routes.ts`.
4. **Probe the preview URLs:** `/privacy-policy`, `/terms`, `/data-deletion` return 200 and contain
   the expected text; the deletion page reads `?code=`.
5. **Callback dry run against preview:** signed POST to `/api/meta/data-deletion` returns JSON, not
   403; status route returns JSON for the code; unknown code returns 404.
6. **Migration review:** `0004_meta_user_id_and_deletion_requests.sql` is additive (nullable
   `meta_user_id`, new table). Confirm no destructive `ALTER`/`DROP`.

### 5.2 Production sequence

| Step | Action                                                                                      | Gate before continuing                                                                                               |
| ---- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1    | Apply migration `0004`                                                                      | Migration succeeds; old Worker still runs (column nullable, new table unused)                                        |
| 2    | Deploy marketing (policy, terms, footer, forms)                                             | `/privacy-policy` and `/terms` 200 on both hosts; home form does not navigate with `?email=`; playbook gate succeeds |
| 3    | Deploy Worker (CSRF exemption, `meta_user_id`, status route, residual cleanup, cache purge) | Callbacks reachable; status route 200; no 5xx in the first minutes                                                   |
| 4    | Verify product links                                                                        | Sign-in and dashboard footers resolve to policy/terms/deletion                                                       |
| 5    | Run the reviewer path end to end with the test account                                      | Connect → insights → comment→DM → inbox → deletion status                                                            |
| 6    | Set the Dashboard legal URLs + callbacks + webhook + permissions                            | Each field saved and screenshotted; `01 §2` items 4–8                                                                |
| 7    | Switch the app to Live / submit for review                                                  | Only after `00 §6` items 1–8 are green                                                                               |
| 8    | Monitor                                                                                     | Worker error rate, 403/404 on `/api/meta/*`, webhook failures, delivery logs                                         |

### 5.3 Rollback

| Failure                               | Rollback                                                                                                                                                                            | Data note                                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Marketing page/content error          | Redeploy the previous marketing build                                                                                                                                               | No data impact                                                              |
| Worker error after deploy             | Redeploy the previous Worker version                                                                                                                                                | Keep migration `0004`; the old Worker ignores the new nullable column/table |
| Migration failure                     | Stop; restore the pre-migration snapshot if the migration partially applied                                                                                                         | Do not run a destructive down-migration in production without a backup      |
| Callback returns 403/500 after deploy | Revert the Worker to the previous version **only if** the previous version had a working callback; otherwise roll forward with the CSRF fix. Never leave Meta callbacks unreachable | Meta retries; check the 36-hour delivery window (`02 §2.1`)                 |
| Deletion status route wrong           | Disable the status link in the policy/deletion page and fall back to the email route; fix forward                                                                                   | Deletion rows persist; do not delete the audit trail                        |
| Reviewer cannot sign in               | Rotate the test credentials, re-invite the Tester, resend the instruction sheet                                                                                                     | No production change                                                        |
| Provenance/entity challenge           | Pause the submission; do not argue in the appeal without authorisation                                                                                                              | `05 P0-1`                                                                   |

**Post-rollback checks.** Re-probe all three legal URLs, the two callbacks (signed), the webhook
handshake, and the deletion status route. Record the result and time in the submission log. If the
rollback reverts the CSRF exemption, the callbacks are unreachable by design — treat that as an
outage and roll forward, not back.
