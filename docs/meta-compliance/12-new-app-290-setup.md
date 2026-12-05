# 12 — New app 2903897919995090 setup

**App:** `2903897919995090` (`Kaplun Creator`) · **Business:** `1875932950068650` (`Kaplun`, verified)
**Use case:** `INSTAGRAM_BUSINESS`

## 1. Already done via MCP

| Item                  | State                                                           |
| --------------------- | --------------------------------------------------------------- |
| App created           | `2903897919995090`                                              |
| Business link         | `1875932950068650`, `CONFIRMED`                                 |
| Business verification | **`business_verification_passes:true`**                         |
| Use case              | `INSTAGRAM_BUSINESS` only                                       |
| Webhook               | `comments`, `messages`, `messaging_postbacks`, `messaging_seen` |
| Webhook callback      | `https://partners.kaplun.tech/api/webhooks/instagram`           |
| Compliance            | `compliant`, no open violations                                 |
| Configuration ID      | `1160998556669485`                                              |
| Worker / local env    | switched to app `290…`, config `1160998556669485`               |

## 2. Manual App Dashboard — Basic Settings

| Field                | Value                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| App name             | `Kaplun` (rename from `Kaplun Creator`; if the old app blocks the name, keep `Kaplun Creator` until the old app is deleted) |
| Contact email        | `fenilmodi4820@gmail.com` (verify if a button appears)                                                                      |
| Privacy Policy URL   | `https://kaplun.tech/privacy-policy`                                                                                        |
| Terms of Service URL | `https://kaplun.tech/terms`                                                                                                 |
| Data deletion URL    | `https://kaplun.tech/privacy-policy#delete-your-data`                                                                       |
| App domains          | `kaplun.tech`, `partners.kaplun.tech`                                                                                       |
| Category             | `Business`                                                                                                                  |
| App icon             | `/home/boxd/tano-clone/public/icon-1024.png` (1024×1024)                                                                    |
| Namespace            | `kaplun` if available; otherwise leave null                                                                                 |

## 3. Manual — Advanced Settings

| Field                       | Value                                                  |
| --------------------------- | ------------------------------------------------------ |
| Valid OAuth Redirect URIs   | `https://partners.kaplun.tech/auth/instagram/callback` |
| Authorization callback URL  | `https://partners.kaplun.tech/auth/instagram/callback` |
| Deauthorize callback URL    | `https://partners.kaplun.tech/api/meta/deauthorize`    |
| `update_notification_email` | optional                                               |
| 2FA                         | recommended for the admin account; not a review gate   |

## 4. Manual — Data Protection Officer

| Field   | Value                 |
| ------- | --------------------- |
| Name    | Fenil Modi            |
| Email   | `privacy@kaplun.tech` |
| Street  | 36, N.R. Park         |
| City    | Deesa                 |
| State   | Gujarat               |
| ZIP     | 385535                |
| Country | India                 |

## 5. Manual — Login configuration

On the use case page:

`https://developers.facebook.com/apps/2903897919995090/use_cases/customize/?use_case_enum=INSTAGRAM_BUSINESS&selected_tab=Unified-Login-API-Setup&product_route=instagram-business&business_id=1875932950068650`

Create one configuration:

| Field           | Select                                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login variation | General                                                                                                                                                                     |
| Access token    | System-user access token (SUAT)                                                                                                                                             |
| Expiration      | Never                                                                                                                                                                       |
| Business assets | Instagram account (required); Ad account empty                                                                                                                              |
| Redirect URL    | `https://partners.kaplun.tech/auth/instagram/callback`                                                                                                                      |
| Permissions     | `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `instagram_manage_insights`, `business_management`, `pages_show_list`, `pages_read_engagement` |

Do not select content publishing, ads, events, catalog, branded content, shopping, marketplace,
`instagram_business_*`, or Instagram-Login permissions.

Save; the Configuration ID is `1160998556669485` and is already set in the Worker.

## 6. After the configuration exists

1. Worker and local env are already switched to app `2903897919995090`, config
   `1160998556669485`, with `INSTAGRAM_AUTH_MODE=unified`.
2. OAuth dialog tested: `302` to the business login; no `URL Blocked`, `App Not Active`, or
   `Invalid Scopes`.
3. Add the seven permissions to App Review. MCP still refuses with `business_use_model`; add them
   in **App Review → Requests → Edit**.
4. Complete Data Use Checkup, screencast, and one API call per permission with a real Instagram
   professional account.
5. Keep the old app `1003932205644285` until the new login is verified end to end.

## 7. Known Meta state

- `business_management` still reports `standard_access:false`; the other six are `tier:BASIC`.
  Add `business_management` to the Login configuration and save, then recheck.
- App Review `can_submit:false` still says a previous submission is under review; there is no
  submission history for this app. Recheck after the permissions are added.
- `requested_privileges` contains only `public_profile`; the seven permissions must be added in the
  Dashboard because MCP returns `business_use_model`.
- API precheck is 0 for every permission.
