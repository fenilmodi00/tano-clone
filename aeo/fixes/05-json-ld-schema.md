# 06 — JSON-LD and India schema (shipped)

**Action:** Ship site-wide Organization, WebSite and Service JSON-LD, with `areaServed: India` on Organization and Service, plus per-page WebPage and BreadcrumbList, FAQPage where an FAQ is visible, and NewsArticle/Article on editorial routes.

**Evidence:** `aeo/site-audit.md` check 7. Live: 0 `application/ld+json` tags on `/` and `/compare/grin-vs-kaplun`; `site_check` reports `schema_types: []`. The working tree adds `src/lib/structured-data.ts`, `src/components/seo/json-ld.tsx`, and renders the graph in the layout, home page and templates.

**Prompts it should move:** all discovery prompts at the entity level; b01 and b05 for branded facts. Schema does not create a ranking by itself, but it gives an engine a parseable service, provider and market.

**Where it goes:** `src/lib/structured-data.ts`, `src/components/seo/json-ld.tsx`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/guides/_components/guide-template.tsx`, the compare/case-study/news templates.

**Status:** live in the 50-route production deploy on 2026-12-02.

**Done when deployed:** the HTML contains one site graph with `areaServed: "India"`, Service `provider` linked to Organization by `@id`, and a WebSite `inLanguage` of `en-IN`; each page has WebPage and BreadcrumbList; FAQPage appears only where the FAQ is visible; the Rich Results Test parses every type without errors.

**Open item:** `Service.serviceType` currently carries `site.positioning`, which says "India's first…". Resolve fix 13 before deploy; schema is machine-readable and an unsupported superlative there is a claim, not decoration.
