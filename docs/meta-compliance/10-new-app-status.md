# 10 — New Meta app status

**App ID:** `1003932205644285` (supersedes `1416265590556319`). **Date:** 2026-12-04.

## 1. What MCP already configured

| Item              | State                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| App name          | `Kaplun`                                                                                                |
| Business owner    | `779235185895147` — linked, `CONFIRMED`                                                                 |
| Use case          | `INSTAGRAM_BUSINESS` only — **no WhatsApp use case**                                                    |
| Instagram webhook | `comments`, `messages`, `messaging_postbacks`, `messaging_seen`                                         |
| Webhook callback  | `https://partners.kaplun.tech/api/webhooks/instagram`                                                   |
| App Review        | `NO_SUBMISSION`                                                                                         |
| Configuration ID  | `1026967059810916` — created in the Dashboard                                                           |
| Standard Access   | enabled (`tier: BASIC`) for the requested permissions                                                   |
| Advanced Access   | **Dashboard only** — MCP returns `business_use_model` until the app is set up as a Tech Provider        |
| Worker secrets    | `META_APP_ID`, `META_APP_SECRET`, `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_CONFIG_ID` set |
| Local env         | `.env.local` / `.dev.vars` updated                                                                      |

## 2. Dashboard-only fields (MCP cannot write)

| Field                          | Value                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------- |
| Privacy Policy URL             | `https://kaplun.tech/privacy-policy`                                              |
| Terms of Service URL           | `https://kaplun.tech/terms`                                                       |
| Data deletion instructions URL | `https://kaplun.tech/privacy-policy#delete-your-data`                             |
| App domains                    | `kaplun.tech`, `partners.kaplun.tech`                                             |
| Category                       | `Business`                                                                        |
| App icon                       | `/home/boxd/tano-clone/public/icon-1024.png` (1024×1024) — **still null in Meta** |
| Contact email                  | `hello@kaplun.tech` — **not verified**; click the link Meta sends                 |
| Authorization callback URL     | `https://partners.kaplun.tech/auth/instagram/callback`                            |
| Deauthorize callback URL       | `https://partners.kaplun.tech/api/meta/deauthorize`                               |
| Valid OAuth redirect URI       | `https://partners.kaplun.tech/auth/instagram/callback` (remove every other URI)   |

## 2a. Contact-email verification

Cloudflare Email Routing is healthy:

- MX: `route1/2/3.mx.cloudflare.net`
- Destination `fenilmodi4820@gmail.com`: verified `2026-12-04T13:16Z`
- `hello@kaplun.tech` and `privacy@kaplun.tech`: enabled forward rules to that Gmail
- Catch-all: disabled/drop, so only those two addresses are forwarded

Meta still reports `contact_email_verified:false`. A Nightmail test was sent to
`hello@kaplun.tech`; if it does not arrive, the likely cause is Facebook's strict DMARC being
broken by forwarding, not a missing rule. The reliable fix is to set the Meta contact email directly
to `fenilmodi4820@gmail.com` and click **Verify** — no forwarding hop. Keep `hello@kaplun.tech` for
public contact.

Nightmail's `kaplun.tech` domain has no DMARC record. Adding `_dmarc.kaplun.tech` TXT
`v=DMARC1; p=none; rua=mailto:hello@kaplun.tech; fo=1` improves Nightmail outbound deliverability;
it does not affect Meta's inbound verification.

## 3. Create the Facebook Login for Business configuration (Dashboard)

The page says “No compatible configurations found”. Create one with these exact values:

| Field           | Select                                                                                                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login variation | **General**                                                                                                                                                                                                                                                                         |
| Access token    | **System-user access token (SUAT)**                                                                                                                                                                                                                                                 |
| Expiration      | **Never**                                                                                                                                                                                                                                                                           |
| Business assets | **Instagram account** (required); leave Ad account empty                                                                                                                                                                                                                            |
| Redirect URL    | `https://partners.kaplun.tech/auth/instagram/callback` — use “Register a new redirect URL” if it is not in the list                                                                                                                                                                 |
| Permissions     | `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `instagram_manage_insights`, `business_management`, `pages_show_list`, `pages_read_engagement` (the last three are Unified Login dependencies; include them only because the setup page requires them) |

Do **not** select: `instagram_content_publishing`, `ads_management`, `ads_read`,
`instagram_manage_events`, `catalog_management`, branded-content, shopping, marketplace, or any
`instagram_business_*` / Instagram-Login permission.

Save the configuration, copy its **Configuration ID**, then set it as the Worker secret and local
env `INSTAGRAM_CONFIG_ID`. The login URL and Standard Access appear only after the configuration is
saved with the redirect URL.

### Then

The configuration is what turns on Standard Access. After saving it:

1. Copy the new **Configuration ID** into the Worker secret and local env `INSTAGRAM_CONFIG_ID`.
2. Confirm the permissions on the use-case page no longer show “Standard access is not set up”.
3. Make one successful Graph call per permission with a real Instagram professional test account
   (`api_testing` is currently 0 for every permission).
4. Request Advanced Access in the App Dashboard (MCP cannot; see §4).

## 4. Advanced Access — Dashboard only

Standard Access is on, but the MCP refuses Advanced Access with:

> This app uses this use case only for its own business. Requesting Advanced Access for it can change
> how the app is set up, which these tools do not do, so request the permission in App Review in the
> App Dashboard.

So add these in **App Dashboard → App Review → Requests → Edit**:

`instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`,
`instagram_manage_insights`, `business_management`, `pages_show_list`,
`pages_read_engagement`.

The last three are Unified Login dependencies included in the configuration. `public_profile` is
required by the use case; let the Dashboard include it automatically.

Do not add `instagram_content_publishing`, ads, events, catalog, branded-content, shopping,
marketplace, Instagram-Login permissions, or WhatsApp permissions.

Then:

1. Make one successful Graph call per permission with a real Instagram professional test account
   (`api_testing` currently 0).
2. Upload the 1024 icon and verify the contact email.
3. Complete Business Verification for portfolio `779235185895147`.
4. Add the reviewer test account, second commenter account, screencast and App Verification text.
5. Submit the review.

## 5. Existing cleanup sheet

`09-app-review-cleanup.md` still contains the paste-ready use-case text, reviewer steps, permission
justifications and screencast shot list. The new app starts clean, so the removal lists in §2 of that
file apply to the old app only; do not add those permissions to the new one.

## 6. Live integration test — 2026-12-04

| Check                                      | Result                                                                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| OAuth dialog                               | `302` to `business.facebook.com/dialog/oauth`; final page is the business login, no `URL Blocked` / `App Not Active` |
| Webhook GET challenge                      | `200` with the exact challenge                                                                                       |
| Webhook wrong verify token                 | `403`                                                                                                                |
| Webhook invalid signature                  | `401`                                                                                                                |
| Webhook valid signature, unknown account   | `200` (accepted so Meta stops retrying)                                                                              |
| Webhook valid signature, malformed JSON    | `400`                                                                                                                |
| Worker `/health`                           | `200`, database up, queue empty                                                                                      |
| Deauthorize without `signed_request`       | `400`                                                                                                                |
| Deletion status unknown id                 | `404`                                                                                                                |
| `POST /api/instagram/connect` without CSRF | `403`                                                                                                                |
| Worker tests                               | 831 passed                                                                                                           |
| SPA tests                                  | 130 passed                                                                                                           |
| Playwright E2E                             | 15 passed                                                                                                            |
| Typecheck / build / lint / format          | pass; lint 0 errors, 5 pre-existing warnings                                                                         |

### Remaining Meta-side blockers

1. `instagram_manage_insights` is now in the Login configuration and reports `standard_access:true`,
   `tier:BASIC`. **Resolved.**
2. App-level **Valid OAuth Redirect URIs** is still `null`. Set
   `https://partners.kaplun.tech/auth/instagram/callback`; the configuration redirect alone may fail
   at the final redirect.
3. App Review `requested_privileges` is `null`. Add the seven permissions in
   **App Review → Requests → Edit** (MCP refuses with `business_use_model`).
4. **Business verification** is false for `779235185895147`.
5. API testing is `0` calls for every permission; connect a real Instagram professional account.
6. Contact email `fenilmodi4820@gmail.com` is still `verified:false`; there is no Verify button in
   the current Basic Settings UI, so leave it unless App Review asks.

## 7. Console audit — 2026-12-04

### Present and correct

- App name `Kaplun`, category `Business`, base domains `kaplun.tech` + `partners.kaplun.tech`
- Privacy, Terms, data-deletion URLs, icon, DPO record (`privacy@kaplun.tech`)
- Business owner `779235185895147` linked; use case `INSTAGRAM_BUSINESS` only
- Webhook: four fields, enabled, `include_values:true`
- Advanced: deauthorize callback and OAuth redirect URI set
- Compliance: `compliant`, no open violations

### Still missing / blocking

| Item                                 | State                                                                                             | Action                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| App Review request                   | 8 privileges in the current request; `can_submit:false`; history empty; status `UNSUBMITTED`      | Open App Review, resolve the draft/previous-submission state, complete all steps        |
| Review steps                         | `use_case`, `screencast`, `api_precheck`, `data_use_checkup` all incomplete                       | Complete each in App Review                                                             |
| `instagram_manage_insights`          | `standard_access:true`, `tier:BASIC`, in current request; **resolved**                            | None                                                                                    |
| Business verification                | MCP still reports `business_verification_passes:false` for owner `779235185895147` (`fenil modi`) | Verify that owning portfolio, or transfer/move the app to the verified Kaplun portfolio |
| API precheck                         | 0 calls                                                                                           | Connect a real Instagram professional account and call each permission                  |
| Auth callback URL                    | `auth_callback_url:null`                                                                          | Set `https://partners.kaplun.tech/auth/instagram/callback`                              |
| Contact email                        | `verified:false`, no Verify button                                                                | Leave unless App Review asks                                                            |
| Namespace, support URL, sub-category | null                                                                                              | Optional; not review gates                                                              |
| 2FA / API settings access            | off                                                                                               | Security recommendation, not a review gate                                              |

The review request currently includes: `public_profile`, `instagram_basic`,
`instagram_manage_comments`, `instagram_manage_messages`, `instagram_manage_insights`,
`business_management`, `pages_show_list`, `pages_read_engagement`.

Unrequested rejected permissions (`email`, ads, events, content publishing, gaming) are not part of
this submission and should stay out.

## 8. Move the app to the verified business

Verified portfolio: `24525521173758680`. Current app owner: `779235185895147` (`fenil modi`).

MCP cannot fix the ownership:

- `devtools_app_business_manage` to `24525521173758680` fails with
  `BUSINESS_ASSET_PERMISSION_REQUIRED`: “your role in it does not include managing apps.”
- The link action also cannot move an app already owned by another business.

### Recommended: transfer the existing app

Do **not** create a new app. A transfer preserves app ID `1003932205644285`, Login configuration
`1026967059810916`, webhook, permissions and the current review request. Meta documents the Use Case
app path:

1. Give your user **Manage apps** in portfolio `24525521173758680`:
   Business Settings → Users → your user → Apps → enable Manage / Full control.
2. App Dashboard → **Review → Verification** → **Remove**.
3. Business Settings → **Apps** → select the app → **Remove**.
4. App Dashboard → **Review → Verification** → **Start Verification**.
5. Select portfolio `24525521173758680`.

After the transfer, MCP should report `owning_business_id:24525521173758680` and
`business_verification_passes:true`. Then re-run the audit and finish the review steps.

### Fallback: new app under the verified portfolio

Only if transfer is unavailable, create a new app and link it to `24525521173758680` after the
Manage apps role is granted. That requires a new app ID, new Login configuration ID, new webhook
subscription, new review request, new secrets, and redoing every Dashboard field.

## 9. New-app attempt — 2026-12-05

Created `2903897919995090` (`Kaplun Creator`) and linked it to `1875932950068650` (`Kaplun`).
Result: **not usable for review**.

- `1875932950068650` has `can_add_assets:true`, but Meta reports
  `business_verification_passes:false` for the app.
- The verified portfolio `24525521173758680` still rejects app linking with
  `BUSINESS_ASSET_PERMISSION_REQUIRED` — the signed-in user's role lacks **Manage apps**.
- `24525521173758680` is not in the MCP business list; only `779…`, `113…` and `187…` are visible.

**Do not point Worker secrets or the Login configuration at `2903897919995090` yet.** It cannot pass
App Review under an unverified owner.

### Fix

1. Grant the signed-in user **Manage apps** on `24525521173758680`:
   Business Settings → Users → your user → Apps → Manage apps / Full control.
2. Transfer `2903897919995090` to `24525521173758680` (it has no configuration yet, so this is
   low-risk), or delete it and create a fresh app after the role is granted.
3. Confirm `business_verification_passes:true` on the app before configuring the Login flow.
