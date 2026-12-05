# 13 — Live test results and review cleanup

**Date:** 2026-12-05 · **App:** `2903897919995090` · **IG account:** `17841452960326556`

## 1. Test identity

The supplied token is a **SYSTEM_USER** token for app `2903897919995090`, valid and non-expiring.
`/me` returns `{}` for system users; every call must use the IG account id.

Scopes observed: `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`,
`instagram_manage_insights`, `instagram_content_publish`, `instagram_manage_events`,
`pages_show_list`, `pages_read_engagement`, `ads_management`, `ads_read`, `public_profile`.
**`business_management` is absent.**

## 2. Working Graph reads

| Check                    | Result                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| IG profile               | `whosfenil`, 767 followers, 34 media; profile picture and biography return                                      |
| Media                    | 5-item pages, IDs, captions, media type, permalink, thumbnail, timestamp                                        |
| Insights                 | `reach` day series works; `profile_views` works with `metric_type=total_value`; `impressions` is removed in v27 |
| Conversations            | `/conversations?platform=instagram` returns 3; cursor pagination works; 50-page response takes ~16.7s           |
| Messages                 | Conversation node and message list work; attachments/generic templates return                                   |
| Comments                 | Top-level comments and replies work; `order=reverse_chronological` works                                        |
| Tags                     | 4 tagged accounts                                                                                               |
| Content publishing limit | `quota_total=100`, `quota_usage=0`                                                                              |
| Account discovery        | `/me/assigned_instagram_accounts` returns `17841452960326556` **without** `business_management`                 |
| `business_management`    | `/me/businesses` fails with `#100 Missing Permission`                                                           |
| Page-scoped              | `/me/accounts` is empty; no Page mailbox access (`#298 read_mailbox`)                                           |

`/me` is not usable; `connected_page` is not a field/edge on the IG user. The code already uses the
IG account id and `/me/assigned_instagram_accounts`.

## 3. Keep / remove before App Review

### Keep — product actually uses these

- `instagram_basic` — profile, avatar, media
- `instagram_manage_messages` — inbox read/send, comment-to-DM
- `instagram_manage_comments` — comment read/reply, webhook processing
- `instagram_manage_insights` — reach, views, interactions, demographics, Reel insights
- `public_profile` — required by the use case

### Keep only if the Login configuration requires them

- `pages_show_list`, `pages_read_engagement` — no Pages call exists in `worker/`; Meta's setup page
  lists them for Unified Login. If removing them keeps Standard Access and the login working, remove.
- `business_management` — `/me/assigned_instagram_accounts` works without it; keep only if the
  configuration or multi-business assignment needs it.

### Remove from the Login configuration — unused

- `instagram_content_publish`
- `instagram_manage_events`
- `ads_management`
- `ads_read`
- every `instagram_business_*` scope (legacy Instagram-Login only)
- `email` if present

Do **not** add any of these to App Review.

## 4. App Review state

- Current request contains **only `public_profile`**.
- The four working Instagram permissions must be added in **App Review → Requests → Edit**; MCP
  returns `business_use_model`.
- `can_submit:false` — “previous submission is being reviewed”; `history.submissions` is empty and
  `submitted_time` is null. Withdraw the phantom draft `2903898263328389`, then create a clean
  request.
- API precheck still shows **0** for every permission despite the live Graph calls. The supplied
  token is a system-user token; use an Instagram **test-user** login for App Review's precheck.

## 5. Dashboard gaps

- Data deletion URL: `null` → `https://kaplun.tech/privacy-policy#delete-your-data`
- Authorization callback URL: `null` → `https://partners.kaplun.tech/auth/instagram/callback`
- Base domains: `kaplun.tech` only; add `partners.kaplun.tech`
- Contact email verified: `false`
- App icon: present

## 6. Env mismatch

`.env.local` and `.dev.vars` set:

`INSTAGRAM_REDIRECT_URI=https://p5174.kaplun.tech/auth/instagram/callback`

but app `2903897919995090` registers only:

`https://partners.kaplun.tech/auth/instagram/callback`

The Worker secret is set to the partners URL. Local OAuth at p5174 needs a **second Login
configuration** with the p5174 redirect; one configuration cannot carry both origins.

## 7. Verdict

- Code and live Graph reads work.
- Webhook verification and signature handling work.
- All product suites pass: 831 worker, 130 SPA, 15 Playwright; typecheck/build/lint/format pass.
- Review is blocked by the empty review request, phantom `can_submit` lock, missing Dashboard fields,
  and the extra Login-configuration scopes.
