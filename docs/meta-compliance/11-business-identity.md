# Business identity for Meta verification

Source document: **Udyam Registration Certificate**, Government of India, Ministry of Micro, Small
and Medium Enterprises. Registration number **UDYAM-GJ-04-0097987**, issued and printed 04/12/2026.
The enterprise is a proprietorship, so there is no CIN, company number or GSTIN.

## 1. Registered facts

| Field                              | Value                                             |
| ---------------------------------- | ------------------------------------------------- |
| Name of enterprise (legal name)    | Kaplun                                            |
| Type of organisation               | Proprietorship                                    |
| Owner / proprietor                 | Fenil Kapilbhai Nasariwala                        |
| Udyam registration number          | UDYAM-GJ-04-0097987                               |
| Date of incorporation/registration | 17/04/2026                                        |
| Date of Udyam registration         | 04/12/2026                                        |
| Major activity                     | Services                                          |
| Enterprise classification          | Micro (2026-27)                                   |
| Social category                    | OBC                                               |
| Flat / door / block no.            | 36                                                |
| Name of premises / building        | N.R. Park                                         |
| Village / town                     | Deesa                                             |
| Block                              | 5                                                 |
| Road / street / lane               | Deesa                                             |
| City                               | Deesa                                             |
| District                           | Banas Kantha                                      |
| State                              | Gujarat                                           |
| PIN                                | 385535                                            |
| Country                            | India                                             |
| Mobile                             | +91 79846 30511                                   |
| Email                              | fenilmodi4820@gmail.com                           |
| GSTIN                              | Not registered                                    |
| NIC codes                          | 63122 (web portals), 62011 (computer programming) |

Single-line address used on the site:

> 36, N.R. Park, Deesa, Banas Kantha, Gujarat 385535, India

**Deliberately not in this repository:** PAN, bank account number, IFSC and government-portal
credentials. Upload those directly in Meta Business Manager, not in the public site or the git
history.

## 2. Where the identity must match

| System                | Value to enter                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Meta Business Manager | Legal name `Kaplun`; registered address above; phone `+91 79846 30511`; email `fenilmodi4820@gmail.com` |
| Meta app owner        | A person who is admin of that business portfolio (currently `fenil modi`, rename to the legal name)     |
| Privacy Policy URL    | `https://kaplun.tech/privacy-policy`                                                                    |
| Terms of Service URL  | `https://kaplun.tech/terms`                                                                             |
| Domain                | `kaplun.tech` (plus `partners.kaplun.tech` in app domains)                                              |

## 3. Published on the site

| Surface                    | File                                                   | Value shown                                                |
| -------------------------- | ------------------------------------------------------ | ---------------------------------------------------------- |
| Footer identity block      | `src/components/layout/footer.tsx`                     | legal name, proprietorship, address, email, phone, Udyam   |
| Organization JSON-LD       | `src/lib/structured-data.ts`                           | `legalName`, `address`, `telephone`, `email`, `identifier` |
| Privacy policy definitions | `src/app/privacy-policy/_components/captured-body.tsx` | controller, country `India`                                |
| Privacy policy contact     | same file, `#contact-us`                               | address, registered email, phone, Udyam                    |
| Terms of Service           | `src/app/terms/page.tsx`                               | operating entity, contact, governing law `India`           |
| Contact page               | `src/app/talk-to-us/_components/captured-body.tsx`     | address, email, phone, Udyam                               |
| LLM index                  | `public/llms.txt`, `public/llms-full.txt`              | registered identity block                                  |
| Canonical constants        | `src/lib/company.ts`                                   | every value above                                          |

The route JSON mirrors (`src/content/pages/privacy-policy.json`, `terms.json`, `talk-to-us.json`)
must carry the same strings because the content validator compares them with the rendered pages.

## 4. Checks before submitting to Meta

```bash
npm run content:validate
npm run content:check
npm run typecheck
npm run test
```

Then confirm on the built site:

1. Footer shows the legal name, Deesa address, registered email, phone and Udyam number.
2. `/privacy-policy`, `/terms` and `/talk-to-us` show the same identity.
3. `view-source:` on `/` contains the `Organization` JSON-LD with `legalName`, `address`,
   `telephone`, `email` and the Udyam `identifier`.
4. No page still says `Kaplun Pvt Limited`, `74 Margravine Gardens` or `London` as the company's
   own location.
5. The Meta Business Manager fields match this table exactly, including the phone country code.

## 5. Open items after this update

- Brand-owner authorisation (`00-gap-register` `05 P0-1`) is still a written document, not a code
  change.
- The seller's Google Business Profile should use the Deesa address only if the business can pass
  Google's verification at that address.
- Counsel should review the DPDP Act wording added to the privacy policy; it is a factual
  statement, not an approved legal opinion.
