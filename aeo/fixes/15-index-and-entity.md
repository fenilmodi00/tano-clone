# Fix 15 — index the site and fix the entity

**Evidence:** `aeo/run-2026-12-05-evidence.md` §1–2. `site:kaplun.tech` = 0 results; the homepage
does not appear for `kaplun`; `"kaplun.tech"` makes Google AI Mode describe a London company.
**Prompts this moves:** every discovery prompt, plus brand queries and wrong-fact answers.
**Where it goes:** Search Console, Bing Webmaster Tools, `/about`, `src/lib/site.ts`,
`src/lib/structured-data.ts`.

## 1. Google Search Console (do first)

1. Open https://search.google.com/search-console → **Add property** → **Domain** → `kaplun.tech`.
2. Cloudflare → DNS → add the TXT record Google gives you. Wait for verification (usually minutes).
3. **Sitemaps** → submit `https://kaplun.tech/sitemap.xml`.
4. **URL Inspection** → request indexing, one at a time, in this order:
   - `https://kaplun.tech/`
   - `https://kaplun.tech/pricing`
   - `https://kaplun.tech/influencer-marketing-india`
   - `https://kaplun.tech/guides/influencer-marketing-india`
   - `https://kaplun.tech/compare`
   - `https://kaplun.tech/guides/klugklug-alternatives`
   - `https://kaplun.tech/guides/chtrbox-alternatives`
   - `https://kaplun.tech/guides/influencer-in-alternatives`
   - the four `/playbooks/*` pages
5. **Settings → Search generative AI** → confirm **Include my site's links and content**.
6. Check **Pages** after 48–72 hours. Do not resubmit daily; that does not speed it up.

## 2. Bing Webmaster Tools + IndexNow

1. https://www.bing.com/webmasters → **Add site** → import from Search Console (fastest) or paste the
   `msvalidate.01` meta tag into the deployment env.
2. Submit `https://kaplun.tech/sitemap.xml`.
3. Run `npm run seo:indexnow` after the next deploy. The key file is already live.
4. In Cloudflare, check **Security → Events** for Googlebot/Bingbot challenges. The live site returns
   200 to a fake Googlebot today, but only Cloudflare's verified-bot logs prove the real one gets in.

## 3. Metadata change (homepage only, visible copy untouched)

Current:
- `<title>Kaplun — The Creator Advertising Platform</title>`
- description: "Kaplun runs creator programmes for consumer brands like a performance channel:
  sourcing, outreach, gifting, payment and reporting, all handled for you."

Change to:
- `<title>Kaplun — AI Influencer Marketing for Indian D2C Brands</title>` (56 chars)
- description: "Kaplun runs AI-led influencer marketing for Indian D2C brands: creator sourcing,
  outreach, gifting, posts and sales reporting, managed for you." (147 chars)

Leave the visible H1 and tagline as they are. This is metadata only; it gives Google and AI engines
the category words the page currently lacks.

## 4. Add `/about` (the page AI can use to identify the company)

Draft copy:

> # About Kaplun
>
> Kaplun is an AI-led influencer marketing service for Indian D2C consumer brands. AI agents source
> and score creators, write personal outreach, match products, book delivery, and track posts and
> sales. In-house strategists set the guardrails and approve key decisions. Brands do not operate a
> self-serve dashboard.
>
> Kaplun is a proprietorship of Fenil Kapilbhai Nasariwala, registered at 36, N.R. Park, Deesa,
> Banas Kantha, Gujarat 385535, India. Udyam registration: UDYAM-GJ-04-0097987. Founded 2026.
>
> **What Kaplun is not.** Kaplun at kaplun.tech is the Indian influencer marketing business described
> here. Other companies that use the Kaplun name — including Kaplun Limited (UK) and Kaplun
> Manufacturing (US) — are separate and unaffiliated.
>
> **What we publish.** Pricing (a fee per live post plus 20% of creator-driven sales; programmes
> start at 100 seeded products a month, typically about $3,000), an India influencer marketing
> guide, creator-cost benchmarks, and comparison pages for the platforms Indian brands shortlist.
>
> **Contact.** [email] · +91 79846 30511 · https://kaplun.tech/pricing

Link it from the footer. Add `AboutPage` + `Organization` JSON-LD.

## 5. Profile copy for Wikidata, Crunchbase, LinkedIn, G2, Capterra

Use the exact same text everywhere (see `aeo/listing-plan.md`):

- **Name:** Kaplun
- **One line:** Kaplun is an AI-led influencer marketing service for Indian D2C brands: AI sources
  creators, runs outreach and gifting, and reports posts and sales.
- **Category:** Influencer marketing platform / managed influencer marketing service.
- **HQ:** Deesa, Gujarat, India.
- **Founded:** 2026.
- **Founder:** Fenil Kapilbhai Nasariwala.
- **Website:** https://kaplun.tech

Wikidata item properties to fill: instance of (business), official website, country (India),
headquarters location (Deesa), founded by (Fenil Kapilbhai Nasariwala), inception (2026), industry
(influencer marketing). Add `sameAs` to LinkedIn, Crunchbase, G2.

## 6. Organization schema

Add these once the profiles exist (replace the placeholders with the real URLs):

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://kaplun.tech/#organization",
  "name": "Kaplun",
  "alternateName": ["Kaplun Tech", "Kaplun AI"],
  "url": "https://kaplun.tech",
  "description": "Kaplun is an AI-led influencer marketing service for Indian D2C brands: AI sources creators, runs outreach and gifting, and reports posts and sales.",
  "foundingDate": "2026-04-17",
  "founder": { "@type": "Person", "name": "Fenil Kapilbhai Nasariwala" },
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "36, N.R. Park",
    "addressLocality": "Deesa",
    "addressRegion": "Gujarat",
    "postalCode": "385535",
    "addressCountry": "IN"
  },
  "identifier": {
    "@type": "PropertyValue",
    "propertyID": "Udyam Registration Number",
    "value": "UDYAM-GJ-04-0097987"
  },
  "sameAs": [
    "https://www.linkedin.com/company/kaplun/",
    "https://www.crunchbase.com/organization/kaplun",
    "https://www.wikidata.org/wiki/Q_PLACEHOLDER",
    "https://www.g2.com/products/kaplun/reviews"
  ]
}
```

## 7. Verify after 7 days

- `site:kaplun.tech` returns the homepage and the India pages.
- `kaplun` top 10 contains `kaplun.tech` (position may still be low; that is fine).
- `"kaplun.tech"` no longer describes Kaplun Limited, London.
- GSC Pages report shows "Indexed" for the 10 URLs above.
