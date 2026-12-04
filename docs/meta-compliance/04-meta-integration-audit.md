# Meta / Instagram integration audit — creator dashboard

Audit date: 2026-12-04. Subject: `/home/boxd/tano-clone/creator-dashboard` (Cloudflare Worker +
React SPA at `https://partners.kaplun.tech`). Method: static review of the files named in the
ticket, the Postgres schema, the SPA surfaces those files feed, and live primary Meta/Cloudflare
documentation fetched on 2026-12-04. **No application code was edited.** No build, test, lint or
deploy was run (out of scope for this ticket).

> **Working-tree caveat.** `creator-dashboard/` is not tracked by the repository's git index
> (`git ls-files` reports no such path), and several files changed _during_ this audit
> (`worker/routes/instagram.ts` grew from 2,238 to 2,525 lines; `worker/platform/auth/csrf.ts`
> gained the Meta callback exemption; `db/schema.ts` gained `preview_username`). All line numbers
> below were re-verified against the files as they stood at the end of the audit. One finding
> (P0-2) was patched by someone else while the audit was in progress; it is reported both as
> observed and as currently mitigated, and the patch is **unverified by a build or test run**.

## Verdict

The core OAuth and token-custody design is sound: 256-bit single-use state stored only as a hash,
AES-256-GCM token envelopes with a fresh IV, a server-side code exchange behind an owner/admin
session, HMAC-verified webhooks over the raw body, and no token path to the browser. The failures
are at the edges: **the Meta data-deletion/deauthorize callbacks cannot identify a Unified Login
grant**, the **public confirmation page is not a status page**, **deauthorize and disconnect retain
Meta-derived data and leave the Meta grant live**, **a normal token expiry or a single `190` deletes
the customer's campaigns and DM logs**, and **the only public privacy policy describes a different
product**.

Severity labels below say whether an item is a **Meta policy** issue, a **security** issue, or
**both**. A policy label means the behaviour conflicts with cited Meta terms/docs; where the
conclusion depends on a live Meta payload or on legal interpretation it is marked and should go to
counsel rather than be treated as settled.

## 1. OAuth flow

### 1.1 Modes, scopes and endpoints

| Mode                              | Entry                                                                                                                        | Scopes requested in code                                                                                                                                                                                                       | Graph host                                               | Token                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `instagram_login` (explicit list) | `https://www.instagram.com/oauth/authorize` (`worker/routes/instagram.ts:454-461`)                                           | `instagram_business_basic`, `instagram_business_manage_messages`, `instagram_business_manage_comments`, `instagram_business_manage_insights` (`:131-138`)                                                                      | `api.instagram.com` for code, then `graph.instagram.com` | short-lived → long-lived 60 d (`:599-669`; `worker/instagram/meta.ts:911-928`)                               |
| `unified` (default)               | `https://www.facebook.com/dialog/oauth` with `config_id`, `override_default_response_type=true`, `prompt=login` (`:465-488`) | none sent in the URL — the Facebook Login for Business configuration decides. The Worker records `instagram_basic`, `instagram_manage_messages`, `instagram_manage_comments`, `instagram_manage_insights` (`:141-146`, `:742`) | `graph.facebook.com`                                     | Business Integration System User token; expiry read from `debug_token` (`worker/instagram/meta.ts:987-1004`) |

Scope review against Meta's current docs:

- `instagram_business_manage_insights` is a real permission for the Instagram Login insights
  endpoint (Meta, _Instagram Account Insights_, permissions row, fetched 2026-12-04), even though
  the Business Login guide's short scope list omits it. Requesting it is justified by the
  insights page.
- `instagram_manage_comments` / `instagram_manage_messages` are required for the `comments` and
  `messages` webhook fields respectively (Meta, _Instagram webhook fields and permissions_,
  fetched 2026-12-04). Both are backed by visible features (auto-reply, inbox).
- `instagram_basic` / `instagram_business_basic` are required by every read. No publishing, ads,
  pages, or hashtag permissions are requested.
- **No scope is requested that has no visible feature.** The narrowing is better than typical.
- Unified Login additionally needs `business_management` for `me/assigned_instagram_accounts`
  (`worker/instagram/meta.ts:681-704` throws a message saying so) and, per Meta's current webhook
  setup guide, may need `pages_show_list` for messaging webhooks when the IG account's Page is not
  shared. Neither appears in code; they can only come from the Dashboard configuration. Whether
  the deployed configuration contains them is **UNVERIFIED** (no Dashboard access).

The `scopes` column is not a trustworthy record in `unified` mode: it is hard-coded to the
expected list (`instagram.ts:742`) even if the configuration granted less or more. The reconnect
gate in `worker/routes/accounts.ts:64-72` then checks that synthetic list, so a missing messaging
scope is invisible to `requiresReconnect`. (P2-3.)

### 1.2 State, redirect URI, PKCE, exchange

- State: 32 random bytes (`crypto.getRandomValues`), returned to Meta, stored only as SHA-256,
  bound to the Better Auth user id **and** workspace id, 15-minute TTL, consumed with a single
  `DELETE ... WHERE state_hash = ? AND user_id = ? AND workspace_id = ? AND expires_at > now()`
  (`instagram.ts:1655-1664`, `worker/platform/db/postgres/instagram-store.ts:408-426`). The
  connect handler also clears this user's prior states and the workspace's expired states
  (`instagram-store.ts:372-406`). This is correct single-use semantics and survives a callback
  race (only one delete returns a row).
- CSRF/session: `/api/instagram/callback` is a normal same-origin POST behind the Better Auth
  cookie and the Worker CSRF guard; the handler additionally requires `owner`/`admin`
  (`instagram.ts:1673-1677`). A leaked state is useless without both the session and the role.
- Redirect URI: the exact `INSTAGRAM_REDIRECT_URI` string is used in the authorize URL and the
  token exchange (`instagram.ts:454-488`, `:599-620`, `:672-680`). **It is never validated to be
  the app's own origin or HTTPS** (`readConfig`, `:343-365`): only non-empty. A bad secret would
  send the code to another origin. Config is trusted, so this is a hardening gap, not an exploit.
- PKCE: none. Neither Meta flow requires it for a confidential server-side client, and the code is
  exchanged with the app secret behind a session, so the absence is acceptable. The code does
  transit the browser (`?code=...&state=...` on `/auth/instagram/callback`), so PKCE would add
  defence against code theft by XSS/extensions. Low priority.
- Code handling: trailing `#_` stripped (`:1687`), code exchanged server-side only, never logged.
- `returnTo`: same-origin path only, rejects `//`, `/auth/sign-in`, `/auth/instagram*`, caps at
  512 chars (`:437-452`). No open redirect found.

**Flow finding (P2-8).** The OAuth `code` and `state` arrive in the query string of a
Worker-served route (`/auth/*` is a Worker route, `wrangler.jsonc:5`). Cloudflare request logs
(observability is enabled, `wrangler.jsonc:64-66`) can record full URLs. Whether this deployment's
log retention includes query strings is **UNVERIFIED**; the code is single-use and the state is
session-bound, so impact is low.

## 2. Token custody

Verified controls:

- AES-256-GCM, 12-byte random IV per encryption, versioned `v1.<iv>.<ciphertext>` envelope, auth
  tag inside the Web Crypto ciphertext (`worker/instagram/crypto.ts:95-133`). Key import rejects
  anything that is not exactly 32 bytes (`:66-72`). A tampered envelope fails closed.
- Decryption happens only in Worker code: `createSendContext` (`worker/instagram/context.ts:43-56`),
  `accountAuth` (`instagram.ts:573-582`), `loadInsights` (`:1380-1387`), the refresh cron
  (`worker/delivery/queue.ts:490-504`). No `accessTokenCiphertext` or plaintext token reference
  exists anywhere under `src/` or `shared/` (grep, 2026-12-04); the SPA receives only
  `{id, username, instagramId, requiresReconnect, expiresAt, previewUsername}`
  (`worker/routes/accounts.ts:74-83`, `instagram.ts:394-409`). The insights payload contains no
  token (`:1374-1609`).
- Meta error text deliberately drops the query string before formatting, because the query carries
  the token (`worker/instagram/errors.ts:108-131`). Meta failures are logged with code/subcode/trace
  only (`instagram.ts:1728-1737`, `:1978-1990`, `:2176-2188`).
- Refresh: Instagram Login refreshes on demand inside 7 days (`instagram.ts:1392-1403`) and via the
  `0 5` cron inside 10 days (`worker/delivery/queue.ts:443-517`); each refresh re-encrypts with a
  fresh IV. Unified tokens are never refreshed (correct; they cannot be).
- Token key: `INSTAGRAM_TOKEN_KEY` is a Worker secret, required by `Env` (`worker/env.ts:38`),
  validated before use (`instagram.ts:371-377`). No default, no fallback.

Gaps:

- **Token in query strings.** Most Graph GETs send `access_token` as a query parameter
  (`worker/instagram/meta.ts:457, 489, 673, 693, 727, 754, 780, 814, 873, 906, 965, 1011, 1032`;
  `worker/routes/instagram.ts:561`). Sends correctly use `Authorization: Bearer` (`meta.ts:168-178`
  and siblings). Meta documents the query form, but URLs are more likely than headers to appear in
  intermediary logs. No code path logs the URL, so this is a defence-in-depth issue (P2-1), not an
  observed leak.
- **Disconnect does not revoke at Meta.** `DELETE /api/instagram/connection` and
  `DELETE /api/instagram/accounts/:id` delete Postgres rows only (`instagram.ts:1746-1758`,
  `accounts.ts:110-123`); no call to `/{ig-user-id}/permissions` or `/me/permissions` exists
  (grep for revoke/permissions, 2026-12-04). An Instagram long-lived token remains valid at Meta
  for up to 60 days after "disconnect", so a copied token keeps working. (P1-3.)
- **Deauthorize writes an empty ciphertext** (`worker/routes/meta.ts:103-110`). The column is
  `notNull` (`db/schema.ts:206-207`), so `""` is stored and `hasInstagramCredentials` treats it as
  absent (`context.ts:37-41`). Routes that do not check `isLive` then call `decryptToken("")`,
  throw, and answer `500` rather than `409`: `/api/instagram/posts`, `/profile`,
  `/conversations`, `/messages` (`instagram.ts:2000-2054`, `:2199-2222`, `:2224-2324`,
  `:2332-2377`). (P2-6.)
- `instagram_accounts` has no `meta_user_id` column (`db/schema.ts:201-226`). This is the root cause
  of the deletion/deauthorize failure in §5.

## 3. Webhooks

- **Signature.** `X-Hub-Signature-256` is verified over the exact raw body read before parsing
  (`worker/routes/webhooks.ts:447-470`), HMAC-SHA-256 with either app secret, constant-time compare
  (`worker/instagram/webhook.ts:76-101`). Missing signature → 401; missing secrets → 500
  (deployment error, not silently accept). This matches Meta's guidance that validation is
  recommended, not optional in practice.
- **Verification handshake.** `hub.mode=subscribe` + exact `hub.verify_token` → echo challenge;
  otherwise 403 (`webhooks.ts:395-418`). The comparison is ordinary string equality, not
  timing-safe (`:401-404`) — low impact (P2-5).
- **Dedupe/replay.** Every parsed event is persisted under a deterministic key
  (`comment:<ig>:<commentId>`, `message:<ig>:<mid>`, `postback:<ig>:<user>:<mid|payload>`,
  `read:<ig>:<user>:<watermark>`) with a unique index (`webhooks.ts:236-330`; `db/schema.ts:460-489`;
  `worker/platform/db/postgres/instagram-store.ts` persist path). A `PROCESSED` row is a no-op, a
  `PENDING`/`FAILED` row is retried, and send-level dedupe (DM log unique key, postback claim table)
  backs it up. There is **no `entry.time`/`issued_at` freshness check**, so a captured valid body can
  be replayed; within 7 days the event key blocks it, after that the DM log (30 days) or the closed
  messaging window blocks a resend. Residual risk is low but the control is incidental rather than
  designed (P2-4).
- **Event storage and retention.** Raw payload JSON is stored in
  `instagram_webhook_events.payload` (`webhooks.ts:99-118`, `db/schema.ts:478-480`), nulled after
  24 h and the row deleted after 7 days (`worker/platform/db/postgres/retention.ts:32-44`).
  Payloads include commenter id, username, comment text, comment/media ids, message text, sender
  id, postback payload and read watermarks (`worker/instagram/webhook.ts:111-149, 193-201,
279-285, 315-319`). DM text is additionally copied into `auto_reply_dm_logs.comment_text`
  (`worker/delivery/engine.ts:485-500`, `:1472-1481`) for 30 days (`retention.ts:45-49`) and shown
  to workspace members via `/api/auto-reply-dm-logs` (`worker/routes/logs.ts:103-121, 168-178`).
- **Failure handling.** Persistence failure → 500 so Meta retries; queue failure marks the event
  `FAILED` and returns 500 (`webhooks.ts:488-510`); a failed chunk is retried per job
  (`:172-197`). Unknown account → 200 so Meta stops retrying (correct).
- **Body cap.** The raw body is capped at 1 MiB (`webhooks.ts:450`; `http.ts:22-35`). Meta batches
  up to 1,000 updates; a batch above the cap throws a 413 that the handler does not catch → Meta
  retries the same oversized batch. (P2-4.)
- **Purpose limitation.** Webhook data is used for the stated purpose only: comment-to-DM
  matching, public replies, postback/read follow-ups and the comment reconciler. No ad targeting,
  profiling or enrichment beyond the creator's own campaign logic was found. The inbound DM text is
  retained to match keywords and to show the creator's log — defensible, but it must be in the
  privacy policy (see P1-5).

## 4. Graph API data minimisation

| Call                                | Fields                                                                                                                                                                                                                          | Used for                                | Verdict                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Profile (insights)                  | IG Login: `username,name,account_type,followers_count,follows_count,media_count,profile_picture_url`; Unified adds `biography,website` (`instagram.ts:1422-1425`)                                                               | Header, follower totals, bio/website    | `follows_count`, `biography`, `website` are fetched but **not rendered anywhere in `src/`** (grep, 2026-12-04). Over-collection (P2-7).                 |
| Account insights                    | `reach,views,accounts_engaged,total_interactions` then `likes,comments,saves,shares`, `profile_links_taps`, `reach` with `follow_type` / `media_product_type`, `follower_demographics` (`instagram.ts:1448-1490`, `:1268-1300`) | Dashboard                               | Matches the feature; demographics has a 45-row cap and 100-follower suppression server-side (Meta docs).                                                |
| Media                               | `id,caption,media_type,media_product_type,media_url,thumbnail_url,timestamp,permalink,like_count,comments_count,is_shared_to_feed,media_audio_type` (`meta.ts:737-738`)                                                         | Posts grid, Reels page                  | `is_shared_to_feed`/`media_audio_type` only on the Reels surface; acceptable.                                                                           |
| Conversations                       | `participants,updated_time,messages.limit(1){message,from,created_time}` with code-1 fallbacks (`meta.ts:545-660`)                                                                                                              | Inbox list                              | Minimum needed for a preview; falls back to ids only.                                                                                                   |
| Thread                              | `messages{id,created_time,from,to,message}` (`meta.ts:666-679`)                                                                                                                                                                 | Thread view                             | 20 most recent, as Meta allows.                                                                                                                         |
| Business Discovery (new, in flight) | `id,username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url` + media expression (`meta.ts:842-883`), triggered from `instagram.ts:1299-1322, 1555, 2017, 2090`                            | "Preview"/benchmark of a public account | Purpose and allowed use not documented; third-party public profile data is displayed and `previewUsername` is persisted (`db/schema.ts:217`). See P1-7. |

- **90-day stitching.** `?days=90` fans out to three 30-day Meta windows and sums them
  (`instagram.ts:1332-1362`), because Meta serves at most 30 days per request and retains 90 days.
  Additive metrics are exact; `reach` and `accounts_engaged` are unique-account metrics, so the sum
  can double-count an account seen in two windows. The code labels this estimate in the UI per the
  docs (`docs/INSTAGRAM_AUTH.md` §Insights); that is an accuracy disclosure, not a policy breach.
- **Demographics.** `follower_demographics` with `timeframe=this_month` for ≤30 days and
  `last_90_days` for 90 (`instagram.ts:1234-1262`); failures degrade to empty arrays, never a
  fabricated zero. Meta's docs list both timeframes for `follower_demographics`; the deprecation
  note applies to `engaged_audience_demographics`. No violation found.
- **Zero-fabrication discipline.** Unavailable metrics stay `null`, not `0` (`meta.ts:822-831`;
  `instagram.ts:792-824`). Good.

The over-collection in the profile call is the only clear minimisation defect; it is not itself a
policy violation, but Meta's App Review expects requested fields to be used.

## 5. Deletion and deauthorize coverage

### 5.1 What the callbacks actually do

`POST /api/meta/data-deletion` and `/api/meta/deauthorize` (`worker/hono/app.ts:180-181`) verify a
`signed_request` HMAC with either app secret, require `user_id`, look up accounts, then delete the
row or clear the token (`worker/routes/meta.ts:34-155`). The lookup is
`ig_user_id = ? OR connected_by_user_id = ?` (`worker/platform/db/postgres/instagram-store.ts:214-227`).

**P0-1 — the lookup cannot identify a Unified Login grant.**
`connected_by_user_id` is the **Better Auth** user id: `saveConnection` writes
`connectedByUserId: context.identity.sub` (`instagram.ts:789`), and `sub` is `identity.userId` from
the session (`worker/auth.ts:42-48`). Meta's deletion callback carries the **app-scoped Meta user
id** of the person removing the app (Meta, _Data Deletion Request Callback_, fetched 2026-12-04:
"the signed request contains an app-scoped ID identifying the user"). In Unified mode the stored
`ig_user_id` is the Instagram professional account id chosen from `me/assigned_instagram_accounts`
(`instagram.ts:672-744`), not the Facebook user id. So neither OR arm matches, `removed` is `0`,
and the endpoint still answers `200 {url, confirmation_code, removed: 0}` (`meta.ts:142-151`).
Meta records the request as delivered; the account row, campaigns, DM logs and click hashes remain.
In Instagram Login mode the exchanged `user_id` is used as `instagramId` (`instagram.ts:645-652`),
so the match normally works there.
_False-positive risk:_ if a live unified deletion payload were shown to carry the IG professional
account id, this would not fire. The code comment at `meta.ts:96-97` asserts that assumption, but
Meta's documented payload is the app-scoped user id and the code stores no Meta user id at all, so
the assumption is unsupported. Confirm with a live test account before closing.
**Category: both (Meta policy §3.d deletion; privacy/security).**

**P0-2 — callbacks were blocked by the CSRF guard (patched during the audit).**
`app.use("/api/*", csrfGuard)` runs before routing (`worker/hono/app.ts:40-44`). The exempt list
was `/api/webhooks`, `/api/internal/tick`, `/api/v1`, `/api/mcp` (`worker/platform/auth/csrf.ts`
at the start of this audit), so an Origin-less, `Sec-Fetch-Site`-less server-to-server POST from
Meta hit `origin === null && fetchSite === null → 403` (`csrf.ts:59-65`) before the signature was
ever checked. During the audit the guard gained
`/^\/api\/meta\/(?:data-deletion|deauthorize)\/?$/` (`csrf.ts:23-25`) and test entries
(`worker/platform/auth/csrf.test.ts:68-69`). **The patch is present and unverified** (no
build/test run permitted here); until it is verified and deployed, both Meta callbacks return 403.
This is the same class of failure the docs claim cannot happen (`docs/INSTAGRAM_AUTH.md` §API
contract: "The Meta callbacks and webhook are exempt").
**Category: both (deletion callback must be reachable; availability).**

**P1-1 — the confirmation page is not a status page.**
The handler mints a fresh random 12-byte `confirmation_code` per request and never stores it
(`meta.ts:146-151`). The SPA page at `/data-deletion` ignores the query string and renders static
text (`src/features/workspace/data-deletion-page.tsx:12-40`). Meta requires the returned URL and
code to "give the user access to a human-readable explanation of the status of their request,
including a legitimate justification for any refusal to delete" (Data Deletion Request Callback
docs, fetched 2026-12-04). A code that cannot be looked up cannot report status. The page also
claims it removes "campaign delivery logs and tracked links" — true only via FK cascade when a row
was actually found — and says nothing about webhook payloads that survive with `workspace_id` set
null. **Category: Meta policy.**

### 5.2 Table-by-table coverage

FKs are real in the migration (`db/migrations/0000_init.sql:314-329`), not just in Drizzle.

| Table                                               | Meta-derived data                                       | Data deletion                                                                     | Deauthorize                          | Residual / note                                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `instagram_accounts`                                | token, IG ids, username, scopes, preview username       | deleted (`meta.ts:112`)                                                           | token cleared, row kept (`:104-110`) | root row                                                                                                        |
| `auto_reply_campaigns`                              | post id/url, keywords, DM copy                          | cascade (`db/schema.ts:265`)                                                      | **kept**                             | campaign config survives deauth indefinitely                                                                    |
| `auto_reply_tracked_links`                          | destination URLs                                        | cascade via campaign/workspace                                                    | **kept**                             | public redirects keep working after deauth                                                                      |
| `auto_reply_link_clicks`                            | `recipient_hash` = HMAC of IGSID, IP hash, UA, referrer | cascade (`schema.ts:357`)                                                         | **kept**                             | derived Platform Data (§12.l) retained                                                                          |
| `auto_reply_dm_logs`                                | commenter id/name, comment/DM text                      | cascade (`schema.ts:393`)                                                         | **kept**                             | 30-day sweep; survives deauth                                                                                   |
| `auto_reply_postback_deliveries`                    | account/campaign ids                                    | `workspace_id` set null; row kept                                                 | kept                                 | idempotency claims, no content                                                                                  |
| `instagram_webhook_events`                          | full payload: commenter ids/text, media ids             | `workspace_id` set null; row kept ≤7 d (payload ≤24 h)                            | kept                                 | **orphaned Meta data after deletion** (`schema.ts:464, 478-480`; `retention.ts:32-44`)                          |
| `operational_events`                                | account id, username, error text in payload             | `workspace_id` set null; ≤14 d                                                    | kept                                 | low content (`retention.ts:55-59`)                                                                              |
| `follower_snapshots`                                | account id, date, count                                 | cascade (`schema.ts:531`)                                                         | **kept**                             | 1-year sweep (`retention.ts:65-69`)                                                                             |
| `instagram_oauth_states`                            | hashed state, Better Auth user/workspace                | **not deleted**                                                                   | not deleted                          | expires in 15 min; expired rows linger until the next connect for that workspace (`instagram-store.ts:387-394`) |
| Valkey `ig:insights:v4:*`                           | profile, demographics, media captions                   | not purged; TTL 30 min (`worker/instagram/insights-cache.ts:19-21, 36-38, 86-92`) | not purged                           | unreachable after the account UUID disappears; short-lived                                                      |
| `auth.user` / `auth.session`                        | email OTP identity (not Meta)                           | kept                                                                              | kept                                 | correct: deleting the creator's login for removing an app would be wrong                                        |
| `workspaces` / `workspace_members` / `service_keys` | no Meta data                                            | kept                                                                              | kept                                 | correct                                                                                                         |

Conclusion: **data deletion is complete only if the row is found**; deauthorize is a token wipe,
not a data-deletion event, and leaves all derived data. `docs/INSTAGRAM_AUTH.md` §Known limits
admits the latter ("Neither action deletes comments, DM logs or campaign analytics"), which is
honest but does not resolve the Platform Terms §3.d.i.2.d obligation to delete Platform Data once
retention is no longer necessary. Counsel should decide the retention basis; the code should at
minimum offer deletion and stop serving after deauthorize. **P1-2, category: both (policy +
privacy).**

## 6. AI processing ("Draft with AI")

**What is sent.** The route reads up to 50 media items from the connected account, filters to
Reels, clips captions to 500 chars (280 in the prompt), and passes: the creator↔assistant chat
text, up to 10 numbered Reel candidates (caption, date, permalink), and the current draft
proposals (name, keywords, DM copy, tracked destination URL) (`worker/routes/auto-reply-assistant.ts:109-176`;
`worker/domain/auto-reply/assistant.ts:97-175`). **No comment text, no DM text, no commenter or
sender ids, no follower/demographic data, and no access token are included** — the route fetches
media only, and the prompt builder never touches the inbox tables. This matches the UI disclosure
(`src/features/auto-reply-assistant/auto-reply-assistant-page.tsx:157-159`). A creator can paste
comment text into the chat; that is user-initiated and goes as chat content.

**Where it goes.** The Worker `AI` binding via `agents/models/ai-sdk`, one turn,
`skipCache: true`, `collectLog: false`, `maxRetries: 0`, 25 s timeout
(`worker/assistant/provider.ts:25-48`). Cloudflare documents Workers AI as **zero data retention
for standard inference** and **no training on Customer Content** (Cloudflare, _Workers AI Data
usage_, fetched 2026-12-04). `collectLog: false` disables AI Gateway request logging; the code
does not persist a transcript.

**Meta-policy analysis.** Platform Data includes usernames, profile pictures and content
(Platform Terms §12.l). Sending the creator's own Reel captions and permalinks to Cloudflare is
"sharing Platform Data" with a Service Provider, permitted only if Cloudflare is bound in writing
to use it solely to provide the service and to comply with the Terms (§5.a.i-ii), and only if the
processing is described in the privacy policy (§4.b-c). No AI-training prohibition was found in
the current Platform Terms (last updated 2026-02-03); the relevant restrictions are purpose
(§3.a.viii), sharing (§3.c, §5), and the privacy policy (§4). Developer Policies §5.6.4 restricts
use of "data obtained from us about the people you reach" to supporting messaging — the assistant
does not use that data, so this clause is not triggered by the current prompt.
**Verdict: not an established violation, but conditional.** It becomes one if the Cloudflare
contract/DPA does not cover Workers AI as a Service Provider, or if the privacy policy does not
disclose it. Both are outside what code review can prove. **Needs counsel + a contract check.**
Related: P1-5 (policy), P1-7 (Business Discovery), P2-7 (unused fields).

Grounding is strong: the model cannot invent a Reel (index resolved server-side), a destination URL
(only URLs the creator typed), or a media id; invalid proposals are dropped with warnings
(`assistant.ts:388-455`). The model output is never executed, only shown as a draft.

## 7. Public reports and tracked links

- **Tracked links.** `GET /r/:slug` resolves a 56-bit slug, records a click (IP hash, recipient
  HMAC, UA truncated to 2 KiB, referrer to 4 KiB), then 302s to an http(s) destination
  (`worker/routes/public.ts:80-154`). Redirect-first, `Referrer-Policy: no-referrer`, destination
  never reflected. The IP hash is `SHA-256(secret:ip)` (`worker/delivery/tracking.ts:141-152`); the
  recipient token is a 22-char HMAC of the IGSID (`:159-168`) so the IGSID never appears in a URL.
  Clicks are deleted after 90 days (`retention.ts:50-54`).
- **IP source.** `getRequestIp` trusts the **first** `X-Forwarded-For` entry (`tracking.ts:170-177`).
  Cloudflare appends the connecting IP to an existing XFF rather than replacing it (Cloudflare,
  _HTTP headers_, fetched 2026-12-04), so a client-supplied first value is attacker-controlled.
  Anyone can therefore mint "unique" clicks and poison `ip_hash`/CTR. The correct source is
  `CF-Connecting-IP` (or the last XFF hop). **P2-2, security/integrity.**
- **Public report.** `/reports/:slug` (HTML) and `/api/public/reports/:slug` (JSON) are
  unauthenticated (`public.ts:634-667`, `:1055-1114`) and gated only by
  `reportShareSlug != null && reportShareEnabled` (`:200`). The projection is built field by field
  and excludes DM copy, comment text, IP/recipient hashes and full destination URLs
  (`:22-26`, `:176-184`, `:292-329`). It does expose workspace name, Instagram username, campaign
  name/goal, keywords, sent/skipped/failed/click counts, top keywords and destination **hosts**.
- **Default-on sharing.** `report_share_enabled` defaults to `true` (`db/schema.ts:292`) and
  campaign creation/import sets `reportShareEnabled: true` (`worker/routes/auto-reply-campaigns.ts:760-761`),
  with a slug generated immediately (`:760`, `:356`, `:467`, `:810`). Nothing in the schema or route
  requires an explicit creator action before the report is live at a public URL. The 72-bit slug is
  unguessable and the page is `noindex`, which bounds the exposure, but the _default_ is public
  disclosure of the creator's handle and campaign setup. **P1-6, category: both (privacy; Platform
  Data username exposure).**
- **Share toggle.** `POST /api/auto-reply-campaigns/:id/report-share` requires owner/admin
  (`:790-792`), sets `reportShareEnabled` and mints a slug on enable (`:807-813`). Turning it off
  makes both endpoints 404 immediately. No expiry, no per-recipient token, no access log.

## 8. Rate limiting, error handling, secrets, least privilege

- **Rate limiting.** The only HTTP-route limiter is the assistant: 5 requests/60 s per
  workspace+user, `429` on exhaustion, `503` if the binding is unavailable
  (`worker/routes/auto-reply-assistant.ts:47-54, 77-83`; `wrangler.jsonc:24-30`). Insights, posts,
  profile, conversations and message send have **no limiter**. A cold 90-day insights read fans out
  to ~13 Graph calls (`instagram.ts:1448-1490`); message send is a Graph write. Meta's Business Use
  Case budget is per app–user pair, so one member can exhaust their own account's budget and
  degrade their workspace, and a compromised session can burn Graph quota / send spam within the
  24-hour window. **P2-9, security/availability.**
- **Error handling.** Meta errors are classified (`reauth` / `missing_permission` / `error`,
  `instagram.ts:1219-1227`) and mapped to 409/403/502. Two problems: (a) reauth and even a normal
  expiry **delete the account row**, cascading campaigns, DM logs, click hashes and snapshots
  (`instagram.ts:1405-1408, 1961-1965, 2166-2172`; cascades above) — a transient `190` or a
  60-day token expiring destroys the customer's configuration and the evidence needed for
  deletion accounting; (b) conversation handlers return Meta's raw message (which includes
  `fbtrace_id`, the Graph path and Meta's text) to the browser (`:2320-2322`, `:2359-2367`).
  **P1-4 (data loss), P2-6 (detail leak).**
- **App secrets.** Server-only (`worker/env.ts:33-35`), used for code exchange, HMAC signatures,
  `appsecret_proof` (`meta.ts:92-97`) and `debug_token` (`meta.ts:987-1004`). `debug_token` sends
  `app_id|app_secret` as the `access_token` query parameter — Meta's documented app access token
  form, but it places the secret in a URL; keep it out of logs (nothing logs it today). Secrets are
  never returned to the SPA and never appear in error bodies. No hard-coded secret found.
- **Least privilege.** Better Auth sessions + owner/admin gates on connect/callback/disconnect/
  assistant; workspace filtering on every account read (`instagram-store.ts:148-162`;
  `accounts.ts:116`); webhook account resolution by Meta's own IG id, so a signed delivery cannot
  reach another tenant. Remaining gaps: no token revocation (P1-3), default-public reports (P1-6),
  `previewUsername` (P1-7), and the unused-profile fields (P2-7). The `APPWRITE_*` credentials in
  `Env` (`worker/env.ts:16-19`) are still a live secret surface for Appwrite Storage
  (`worker/platform/storage/appwrite.ts`), unrelated to Meta but worth reviewing for scope.

## 9. Findings

Severity: **P0** = Meta callback/legal failure or exploit with no workaround; **P1** = policy or
security failure needing a fix before scaling; **P2** = hardening/accuracy. "Policy" = conflicts
with cited Meta terms/docs; "Security" = confidentiality/integrity/availability.

| ID    | Sev | Type              | Finding                                                                                                                                                                                                                                                         | Evidence                                                                                                                                                                                                  | Remediation                                                                                                                                                                                                                                             |
| ----- | --- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0-1  | P0  | Both              | Unified Login data-deletion/deauthorize never matches the grant: lookup uses `ig_user_id` or the **Better Auth** id, while Meta sends the app-scoped Meta user id; endpoint still returns `removed: 0` + a confirmation code                                    | `worker/routes/meta.ts:94-117, 139-151`; `worker/platform/db/postgres/instagram-store.ts:214-227`; `worker/routes/instagram.ts:672-744, 746-792`; `worker/auth.ts:42-48`; Meta deletion docs (2026-12-04) | Add `meta_user_id` (from `debug_token.user_id` at connect) and match on it; keep `ig_user_id` match for IG Login; return non-2xx or an explicit "not found" status when a valid request matches nothing; add a unified fixture where the two ids differ |
| P0-2  | P0  | Both              | `/api/meta/data-deletion` and `/api/meta/deauthorize` were rejected 403 by the CSRF guard for Origin-less Meta POSTs (deterministic from the guard code path; no live Meta POST was executed in this audit); guard now exempts them; patch **unverified**       | `worker/hono/app.ts:40-44`; `worker/platform/auth/csrf.ts:23-25, 59-65`; `worker/platform/auth/csrf.test.ts:68-69`; Meta deletion docs                                                                    | Run `npm run check` (or at least worker tests + build) and deploy; add an end-to-end request through the Hono app (not the handler directly) to the meta callback tests                                                                                 |
| P1-1  | P1  | Policy            | Confirmation code is random per request, never persisted; `/data-deletion?code=` renders static text, so it cannot report request status as Meta requires; page overstates/understates what was deleted                                                         | `worker/routes/meta.ts:146-151`; `src/features/workspace/data-deletion-page.tsx:12-40`; Meta deletion docs                                                                                                | Persist a deletion-request row (code hash, timestamps, matched counts, status/reason); render status server-side or via a public lookup endpoint; state the retained categories (webhook events ≤7 d)                                                   |
| P1-2  | P1  | Both              | Deauthorize only clears the token; campaigns, tracked links, click hashes, DM logs, snapshots and postback claims survive indefinitely; deletion also leaves webhook payload rows (workspace nulled)                                                            | `worker/routes/meta.ts:103-110`; `db/schema.ts:265, 357, 393, 531`; `worker/platform/db/postgres/retention.ts:32-69`; Meta Platform Terms §3.d.i.2 (2026-12-04)                                           | On deauthorize, delete derived data or start a documented deletion clock; delete webhook rows for the account/workspace on deletion; put the retention basis in the privacy policy; counsel review                                                      |
| P1-3  | P1  | Security          | Disconnect deletes rows but never revokes the Meta grant; a copied long-lived token stays valid up to 60 days                                                                                                                                                   | `worker/routes/instagram.ts:1746-1758`; `worker/routes/accounts.ts:110-123`; no revoke call (grep, 2026-12-04); Meta Business Login docs (refresh/60-day lifetime)                                        | Call `DELETE /{ig-user-id}/permissions` (or `/me/permissions`) before deleting; record failures as operational events; do not block the local delete on Meta                                                                                            |
| P1-4  | P1  | Security          | A normal token expiry or one `190` deletes the account and **cascades** campaigns, DM logs, clicks and snapshots; customers lose configuration and deletion evidence without notice                                                                             | `worker/routes/instagram.ts:1405-1408, 1961-1965, 2166-2172`; `db/schema.ts:265, 357, 393, 531`                                                                                                           | Replace delete-on-error with `requires_reconnect` + empty ciphertext; delete only on explicit disconnect/data deletion; surface the reconnect state in UI                                                                                               |
| P1-5  | P1  | Policy            | No product privacy policy describes Instagram professional data, comment/DM content, retention windows, Workers AI, or the deletion path; the only linked policy is a captured marketing policy about a Gmail AI agent that lists Instagram as a login provider | `src/app/privacy-policy/_components/captured-body.tsx:250-290` (marketing site, read 2026-12-04); no privacy route in `creator-dashboard/src/app/routes.tsx`; Meta Platform Terms §4.b-c                  | Write a dashboard privacy policy covering each table/retention window and the AI sub-processor; set it in the App Dashboard; counsel review; confirm the App Dashboard URL (**UNVERIFIED**)                                                             |
| P1-6  | P1  | Both              | Public report is enabled and slugged by default, exposing workspace name, IG handle, keywords and campaign metrics at an unauthenticated URL before the creator opts in                                                                                         | `db/schema.ts:292`; `worker/routes/auto-reply-campaigns.ts:760-761`; `worker/routes/public.ts:194-262, 634-667, 1055-1114`                                                                                | Default `reportShareEnabled=false`; require an explicit share action; show exactly what becomes public; add expiry/revoke and consider a per-share token                                                                                                |
| P1-7  | P1  | Policy            | New Business Discovery "preview" attaches and displays a third party's public profile (bio, website, follower/media counts, media) and persists `preview_username`; allowed use/storage not documented                                                          | `worker/routes/instagram.ts:1299-1322, 1555, 1765-1849, 2017, 2090`; `worker/instagram/meta.ts:842-883`; `db/schema.ts:217`; Developer Policies §6.2                                                      | Document the purpose in App Review + privacy policy; confirm Business Discovery allowed use with counsel; persist only the handle; add a kill switch and a data-retention line                                                                          |
| P2-1  | P2  | Security          | Access tokens are sent as query parameters on most Graph GETs                                                                                                                                                                                                   | `worker/instagram/meta.ts:457, 489, 673, 693, 727, 754, 780, 814, 873, 906, 965, 1011, 1032`; `worker/routes/instagram.ts:561`                                                                            | Prefer `Authorization: Bearer` where Meta accepts it; ensure subrequest URLs are excluded from log export                                                                                                                                               |
| P2-2  | P2  | Security          | `X-Forwarded-For` first hop is spoofable behind Cloudflare; unique clicks/CTR and `ip_hash` can be forged                                                                                                                                                       | `worker/delivery/tracking.ts:170-177`; Cloudflare HTTP headers doc (2026-12-04)                                                                                                                           | Use `CF-Connecting-IP` first, then the last XFF hop; reject malformed IPs                                                                                                                                                                               |
| P2-3  | P2  | Policy            | Unified `scopes` are recorded as granted regardless of the configuration, so the reconnect gate can be wrong                                                                                                                                                    | `worker/routes/instagram.ts:742`; `worker/routes/accounts.ts:64-72`                                                                                                                                       | Read granted scopes from `debug_token` (`scopes`) and store those; compare provider-appropriate sets                                                                                                                                                    |
| P2-4  | P2  | Security          | No webhook freshness check; 1 MiB body cap rejects oversized Meta batches with 413                                                                                                                                                                              | `worker/routes/webhooks.ts:450`; `worker/instagram/webhook.ts:76-101`; `http.ts:22-35`; Meta webhook setup doc (1,000-update batches, 36 h retries)                                                       | Reject `entry.time` older than a window; raise/stream the cap or return 200 after partial persistence for oversized batches                                                                                                                             |
| P2-5  | P2  | Security          | Verify-token comparison is not timing-safe                                                                                                                                                                                                                      | `worker/routes/webhooks.ts:400-404`                                                                                                                                                                       | Use the existing constant-time helper or a hash compare                                                                                                                                                                                                 |
| P2-6  | P2  | Security          | Post-deauthorize read routes 500 instead of 409; conversation handlers pass Meta's raw error text (path, fbtrace) to the browser                                                                                                                                | `worker/routes/instagram.ts:2000-2054, 2199-2222, 2224-2324, 2332-2369`                                                                                                                                   | Check `hasInstagramCredentials`/`isLive` before `accountAuth`; return 409 `not_connected`; map Meta text to a generic message and log the detail                                                                                                        |
| P2-7  | P2  | Policy            | `biography`, `website`, `follows_count` are fetched but never rendered; Business Discovery fetches the same unused fields for third parties                                                                                                                     | `worker/routes/instagram.ts:1422-1425`; `worker/instagram/meta.ts:865`; no `src/` usage (grep, 2026-12-04)                                                                                                | Drop fields with no surface, or add the surface; align App Review justification                                                                                                                                                                         |
| P2-8  | P2  | Security          | OAuth code/state travel in a Worker-served URL; Cloudflare logs may retain query strings                                                                                                                                                                        | `wrangler.jsonc:5, 64-66`; `docs/INSTAGRAM_AUTH.md` §Flow                                                                                                                                                 | Verify log retention excludes query strings; consider PKCE and a fragment-based handoff                                                                                                                                                                 |
| P2-9  | P2  | Security          | Only the assistant route is rate-limited; Graph read/write routes are unbounded per session                                                                                                                                                                     | `worker/routes/auto-reply-assistant.ts:47-54`; `wrangler.jsonc:24-30`; no limiter in `worker/routes/instagram.ts`                                                                                         | Add per-workspace+user limits to insights/posts/conversations/messages; back off on Meta 4/17/613/80002                                                                                                                                                 |
| P2-10 | P2  | Neither (hygiene) | Schema comment says payloads are kept for a 30-day forensic window; the sweep deletes the row at 7 days                                                                                                                                                         | `db/schema.ts:478-480` vs `worker/platform/db/postgres/retention.ts:40-44`                                                                                                                                | Correct the comment or the sweep; keep one retention table in the docs                                                                                                                                                                                  |
| P2-11 | P2  | Neither (hygiene) | Expired OAuth states linger for workspaces that never reconnect; insights cache is never purged on deletion (short TTL)                                                                                                                                         | `worker/platform/db/postgres/instagram-store.ts:387-394`; `worker/instagram/insights-cache.ts:19-38`                                                                                                      | Add the states table to the retention sweep; delete `ig:insights:*` on account deletion (best effort)                                                                                                                                                   |

### Positives worth preserving

AES-256-GCM with per-token IVs and a validated 32-byte key; no token in the SPA bundle or API
responses; Meta error formatting strips the token-bearing query string; single-use hashed state
bound to user+workspace with an atomic consume; HMAC over the raw webhook body with a constant-time
compare and dual-secret support; webhook account resolution by Meta's own id (tenant isolation);
webhook dedupe persisted before enqueue with per-job failure isolation; assistant prompts exclude
comments/DMs and resolve every model choice against server-owned data; Workers AI called with
cache and log collection disabled; public report projection built field by field with destination
hosts only.

### False-positive risks and things not verified

- P0-1 depends on Meta's documented payload shape. If a live unified deletion request carries the
  IG professional account id, the lookup works; the absence of a stored Meta user id still leaves
  the `connected_by_user_id` OR arm semantically wrong. **Test with a real unified account.**
- P0-2 is patched in the working tree. If the build/tests pass and the patch is deployed, close it.
- P1-5 assumes the App Dashboard points at `kaplun.tech/privacy-policy`. No Dashboard access; the
  URL is **UNVERIFIED**. The content of that page, however, is verified from the repo.
- P1-6/P1-7 are risk findings: unguessable slugs and `noindex` bound P1-6; Business Discovery may
  be an allowed use, so P1-7 is a review obligation, not an established breach.
- Cloudflare's DPA/Workers AI terms were not reviewed as contracts; only the public data-usage page
  was. Workers AI ZDR/no-training is documented, but the Service Provider **written agreement**
  requirement in Platform Terms §5.a is a contract question.
- No live Meta credentials, no production logs, no Cloudflare log-export inspection, no build/test
  run, no App Review status, and no confirmation of the deployed `INSTAGRAM_AUTH_MODE`,
  `INSTAGRAM_CONFIG_ID` permission set, or `business_management`/`pages_show_list` presence.

### Open questions

1. Does the deployed unified Login configuration include `business_management` and
   `pages_show_list`, and which scopes does `debug_token` actually report? (P2-3)
2. What is the product's actual App Dashboard privacy-policy URL, and will counsel approve a policy
   that covers comment/DM content and Workers AI? (P1-5)
3. What retention basis justifies keeping campaigns, DM logs and click hashes after deauthorize?
   (P1-2)
4. Is the Business Discovery preview an approved use, and may the third-party profile be persisted
   as `preview_username`? (P1-7)
5. Does the Cloudflare agreement satisfy Platform Terms §5.a for Workers AI as a Service Provider?

### Sources (all fetched 2026-12-04)

- Meta Platform Terms (last updated 2026-02-03): https://developers.facebook.com/terms/
- Meta Developer Policies (last updated 2026-12-01): https://developers.facebook.com/devpolicy/
- Data Deletion Request Callback: https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback
- Manually Build a Login Flow (deauthorize callback): https://developers.facebook.com/documentation/facebook-login/guides/advanced/manual-flow
- Instagram Platform overview: https://developers.facebook.com/documentation/instagram-platform/overview
- Business Login for Instagram (code TTL, `#_`, 60-day token, refresh): https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login
- Instagram Account Insights: https://developers.facebook.com/documentation/instagram-platform/api-reference/instagram-user/insights
- Instagram Webhooks / setup / fields: https://developers.facebook.com/documentation/instagram-platform/webhooks ; `.../webhooks/setup` ; `.../webhooks/fields`
- Cloudflare HTTP headers (XFF append): https://developers.cloudflare.com/fundamentals/reference/http-headers/
- Cloudflare Workers AI data usage (ZDR, no training): https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Cloudflare Agents AI SDK provider (request options): https://developers.cloudflare.com/agents/models/ai-sdk/
