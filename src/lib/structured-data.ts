import { company } from "./company";
import { absoluteUrl, site } from "./site";

/** Schema.org FAQ entry as stored in the page JSON. */
export type FaqItem = {
  q: string;
  a: string;
};

type JsonLdObject = Record<string, unknown>;

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;
const serviceId = `${site.url}/#service`;

const organization: JsonLdObject = {
  "@type": "Organization",
  "@id": organizationId,
  name: site.name,
  legalName: company.legalName,
  url: site.url,
  description: site.description,
  areaServed: site.areaServed,
  alternateName: site.alternateName,
  slogan: site.tagline,
  // Google's logo guidelines want a raster image with explicit dimensions;
  // SVG is not a supported Organization logo format.
  logo: {
    "@type": "ImageObject",
    url: absoluteUrl("/brand/kaplun-icon-v2-512.png"),
    width: 512,
    height: 512,
  },
  image: {
    "@type": "ImageObject",
    url: absoluteUrl("/opengraph-image"),
    width: 1200,
    height: 630,
  },
  email: company.email,
  telephone: company.phoneE164,
  foundingDate: company.incorporatedOn,
  founder: { "@type": "Person", name: company.proprietor },
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.locality,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.countryCode,
  },
  identifier: {
    "@type": "PropertyValue",
    propertyID: "Udyam Registration Number",
    value: company.udyam,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      email: company.supportEmail,
      areaServed: site.areaServed,
    },
    {
      "@type": "ContactPoint",
      contactType: "privacy",
      email: company.privacyEmail,
      areaServed: site.areaServed,
    },
  ],
};

const website: JsonLdObject = {
  "@type": "WebSite",
  "@id": websiteId,
  name: site.name,
  alternateName: [site.alternateName],
  // Google's site-name guidelines require the canonical home page, with the
  // trailing slash that the canonical link uses.
  url: absoluteUrl("/"),
  description: site.description,
  inLanguage: site.locale.replace("_", "-"),
  publisher: { "@id": organizationId },
};

const service: JsonLdObject = {
  "@type": "Service",
  "@id": serviceId,
  name: "AI-led influencer marketing",
  serviceType: site.positioning,
  provider: { "@id": organizationId },
  areaServed: site.areaServed,
  audience: {
    "@type": "Audience",
    audienceType: "D2C consumer brands in India",
  },
  description: site.description,
};

/** Site-wide Organization, WebSite and Service entities linked by `@id`. */
export const siteGraph: JsonLdObject = {
  "@context": "https://schema.org",
  "@graph": [organization, website, service],
};

const homePageId = `${site.url}/#webpage`;

/**
 * Homepage entity. Google's site-name system reads the home page's content and
 * its structured data; naming the page and tying it to the brand entity keeps
 * the brand signal in one node instead of only in the title.
 */
export const homePageGraph: JsonLdObject = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": homePageId,
      url: absoluteUrl("/"),
      name: `${site.name} — ${site.tagline}`,
      description: site.description,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
      publisher: { "@id": organizationId },
      inLanguage: site.locale.replace("_", "-"),
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
      },
    },
  ],
};

type PageGraphInput = {
  route: string;
  title: string;
  description: string;
};

const SECTION_TRAILS: ReadonlyArray<{ prefix: string; label: string; path: string }> = [
  { prefix: "/guides/", label: "Guides", path: "/guides" },
  { prefix: "/compare/", label: "Compare", path: "/compare" },
  { prefix: "/use-cases/", label: "Use cases", path: "/use-cases" },
  { prefix: "/news/", label: "News", path: "/news" },
  { prefix: "/playbooks/", label: "Playbooks", path: "/playbooks" },
  { prefix: "/case-studies/", label: "Case studies", path: "/case-studies" },
  { prefix: "/careers/", label: "Careers", path: "/careers" },
];

const BREADCRUMB_LABELS: Readonly<Record<string, string>> = {
  "/influencer-marketing-india": "Influencer marketing in India",
  "/guides/influencer-marketing-india": "Influencer marketing in India",
};

/**
 * WebPage plus BreadcrumbList for a route. Detail routes gain their section
 * level (Guides, Compare, Use cases); top-level routes stay Home > title.
 */
export function pageGraph({ route, title, description }: PageGraphInput): JsonLdObject {
  const section = SECTION_TRAILS.find((trail) => route.startsWith(trail.prefix));
  const leaf = { name: BREADCRUMB_LABELS[route] ?? title, path: route };
  const crumbs = [
    { name: "Home", path: "/" },
    ...(section ? [{ name: section.label, path: section.path }] : []),
    ...(route === "/" ? [] : [leaf]),
  ];
  const breadcrumbId = `${site.url}${route}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${site.url}${route}#webpage`,
        url: absoluteUrl(route),
        name: title,
        description,
        isPartOf: { "@id": websiteId },
        breadcrumb: { "@id": breadcrumbId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(crumb.path),
        })),
      },
    ],
  };
}

type ArticleGraphInput = {
  route: string;
  title: string;
  description: string;
};

type NewsArticleGraphInput = ArticleGraphInput & {
  datePublished: string;
  dateModified?: string;
};

function articleGraph(
  type: "NewsArticle" | "Article",
  { route, title, description }: ArticleGraphInput,
  dates?: { datePublished: string; dateModified: string },
): JsonLdObject {
  const webpageId = `${site.url}${route}#webpage`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: absoluteUrl(route),
        name: title,
        description,
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": type,
        "@id": `${site.url}${route}#article`,
        headline: title,
        description,
        ...(dates ?? {}),
        author: { "@id": organizationId },
        publisher: { "@id": organizationId },
        mainEntityOfPage: { "@id": webpageId },
        isPartOf: { "@id": websiteId },
      },
    ],
  };
}

/** NewsArticle for editorial routes such as press coverage. */
export function newsArticleGraph({
  datePublished,
  dateModified,
  ...input
}: NewsArticleGraphInput): JsonLdObject {
  return articleGraph("NewsArticle", input, {
    datePublished,
    dateModified: dateModified ?? datePublished,
  });
}

/** Article for the case-study library. */
export function caseStudyGraph(input: ArticleGraphInput): JsonLdObject {
  return articleGraph("Article", input);
}

/**
 * FAQPage for a route's FAQ items, or `null` when the page has none so an
 * empty `mainEntity` is never emitted.
 */
export function faqPage(faq: readonly FaqItem[]): JsonLdObject | null {
  if (faq.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
