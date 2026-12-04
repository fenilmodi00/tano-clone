# 10 — New Meta app status

**App ID:** `1003932205644285` (supersedes `1416265590556319`). **Date:** 2026-12-04.

## 1. What MCP already configured

| Item | State |
| --- | --- |
| App name | `Kaplun` |
| Business owner | `779235185895147` — linked, `CONFIRMED` |
| Use case | `INSTAGRAM_BUSINESS` only — **no WhatsApp use case** |
| Instagram webhook | `comments`, `messages`, `messaging_postbacks`, `messaging_seen` |
| Webhook callback | `https://partners.kaplun.tech/api/webhooks/instagram` |
| App Review | `NO_SUBMISSION` |
| Worker secrets | `META_APP_ID`, `META_APP_SECRET`, `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` set to the new app |
| Local env | `.env.local` / `.dev.vars` updated |

## 2. Dashboard-only fields (MCP cannot write)

| Field | Value |
| --- | --- |
| Privacy Policy URL | `https://kaplun.tech/privacy-policy` |
| Terms of Service URL | `https://kaplun.tech/terms` |
| Data deletion instructions URL | `https://kaplun.tech/privacy-policy#delete-your-data` |
| App domains | `kaplun.tech`, `partners.kaplun.tech` |
| Category | `Business` |
| App icon | `/home/boxd/tano-clone/public/icon-1024.png` (1024×1024) |
| Contact email | `hello@kaplun.tech` — verify the link Meta sends |
| Authorization callback URL | `https://partners.kaplun.tech/auth/instagram/callback` |
| Deauthorize callback URL | `https://partners.kaplun.tech/api/meta/deauthorize` |
| Valid OAuth redirect URI | `https://partners.kaplun.tech/auth/instagram/callback` (remove every other URI) |

## 3. Standard Access + Login configuration

The new app has `INSTAGRAM_BUSINESS` configured, but every requested permission currently reports:

> `standard_access: false`, `tier: NONE`, “Standard access is not set up for this permission. Set it up in the App Dashboard first; these tools cannot turn it on.”

That is the next Dashboard action. On the use-case page:

`https://developers.facebook.com/apps/1003932205644285/use_cases/customize/?use_case_enum=INSTAGRAM_BUSINESS&selected_tab=Unified-Login-API-Setup&product_route=instagram-business&business_id=779235185895147`

1. Open **Unified Login API Setup**.
2. Create/select the Facebook Login for Business configuration.
3. Set the redirect URL to `https://partners.kaplun.tech/auth/instagram/callback`.
4. Copy the **new Configuration ID** and set it as the Worker secret `INSTAGRAM_CONFIG_ID`.
5. Save the configuration; confirm the four permissions show Standard Access.

Until the new `INSTAGRAM_CONFIG_ID` is set, the Worker still holds the old app's configuration ID and Instagram connection will fail with `config_missing`/invalid configuration. The app has no connected accounts, so this is a setup gap, not data loss.

## 4. After Standard Access

Use the Meta MCP to add only these to App Review, one at a time:

`instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`,
`instagram_manage_insights`.

`public_profile` is required by the use case; let the Dashboard include it automatically.
Do not add `business_management`, `pages_show_list`, `instagram_content_publish`, ads, events,
Instagram-Login permissions, or WhatsApp permissions.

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
