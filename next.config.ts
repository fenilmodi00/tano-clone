import type { NextConfig } from "next";

// Keep the Cloudflare dev hostname in the default: without it Next blocks the
// HMR origin and the client never hydrates behind https://dev.kaplun.tech.
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "127.0.0.1,localhost,dev.kaplun.tech")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Origin of a configured URL, or `undefined` for an unset/malformed value so
// the policy can never carry an empty or "null" source token.
function configuredOrigin(url: string | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  try {
    const { origin } = new URL(url);
    return origin === "null" ? undefined : origin;
  } catch {
    return undefined;
  }
}

// Sources belonging to a consent-gated integration: empty until its env var is
// configured, so the shipped policy never names endpoints the build won't load.
const enabledSources = (enabled: boolean, ...sources: Array<string | undefined>) =>
  enabled ? sources.filter((source): source is string => Boolean(source)) : [];

// Consent-gated analytics and marketing tags. The consent banner decides
// whether they may load; these origins enter the CSP only when the matching env
// var is configured, keeping an unconfigured build's policy narrow.
const GA_ENABLED = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim());
const ADS_ENABLED = Boolean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim());
const META_ENABLED = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim());
const RB2B_ENABLED = Boolean(process.env.NEXT_PUBLIC_RB2B_SCRIPT_URL?.trim());
const RB2B_SCRIPT_ORIGIN = configuredOrigin(process.env.NEXT_PUBLIC_RB2B_SCRIPT_URL);

const ADS_SOURCES = [
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://www.google.com",
];

const SCRIPT_SOURCES = [
  ...enabledSources(GA_ENABLED, "https://www.googletagmanager.com"),
  ...enabledSources(ADS_ENABLED, "https://www.googletagmanager.com", ...ADS_SOURCES),
  ...enabledSources(META_ENABLED, "https://connect.facebook.net"),
  ...enabledSources(RB2B_ENABLED, RB2B_SCRIPT_ORIGIN),
];

const CONNECT_SOURCES = [
  ...enabledSources(
    GA_ENABLED,
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://www.googletagmanager.com",
  ),
  ...enabledSources(ADS_ENABLED, ...ADS_SOURCES),
  ...enabledSources(META_ENABLED, "https://www.facebook.com"),
  ...enabledSources(RB2B_ENABLED, "https://*.rb2b.com", "https://*.retention.com"),
];

const IMG_SOURCES = [
  ...enabledSources(
    GA_ENABLED,
    "https://*.google-analytics.com",
    "https://www.googletagmanager.com",
  ),
  ...enabledSources(ADS_ENABLED, ...ADS_SOURCES),
  ...enabledSources(META_ENABLED, "https://www.facebook.com"),
];

// Applied to production responses only: the dev server injects its own inline
// HMR runtime, so the shipped policy is not meant to gate local development.
// The analytics/marketing origins above are consent-gated and only added when
// their integration is configured.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src ${["'self'", "'unsafe-inline'", ...SCRIPT_SOURCES].join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${["'self'", "data:", "blob:", ...IMG_SOURCES].join(" ")}`,
  "media-src 'self'",
  "font-src 'self'",
  `connect-src ${["'self'", ...CONNECT_SOURCES].join(" ")}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Prerendered pages and RSC payloads leave Next with
// `Cache-Control: s-maxage=31536000, stale-while-revalidate=...`, because
// Vercel's edge cache is scoped to a deployment and flushes on every deploy. A
// non-Vercel CDN keys on the URL alone, so honouring that year-long edge TTL
// would keep serving one deployment's HTML after the next one ships. Override
// only the CDN lifetime with `CDN-Cache-Control` (preferred over `Cache-Control`
// by Cloudflare and Vercel for edge caching): ten minutes fresh plus a day of
// stale-while-revalidate. HTML `Cache-Control` stays untouched because Next owns
// the browser lifetime and the `Vary` set that keeps RSC and HTML variants
// apart.
const HTML_BROWSER_CACHE = "public, max-age=0, must-revalidate";
const HTML_CDN_CACHE = "public, max-age=600, stale-while-revalidate=86400";

// Content-hashed assets never change under their URL.
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

// Unhashed media: a week fresh, a day of background revalidation and a week of
// stale-if-error so an origin hiccup still serves the last good copy.
const MEDIA_CACHE = "public, max-age=604800, stale-while-revalidate=86400, stale-if-error=604800";

// Optimised images: 31 days fresh (matching `images.minimumCacheTTL`) with a
// week of stale-while-revalidate.
const IMAGE_CACHE = "public, max-age=2678400, stale-while-revalidate=604800";

const OG_IMAGE_CACHE = "public, max-age=86400, stale-while-revalidate=604800";
const METADATA_CACHE = "public, max-age=3600, stale-while-revalidate=86400";
const ICON_CACHE = "public, max-age=604800, stale-while-revalidate=604800";

// Apply the same lifetime to the browser and the CDN.
const edgeAndBrowserCache = (value: string) => [
  { key: "Cache-Control", value },
  { key: "CDN-Cache-Control", value },
];

const PARTNER_HOST = "partners.kaplun.tech";
const MARKETING_ORIGIN = "https://kaplun.tech";

/**
 * The local preview tunnel. It is a public hostname inside the `kaplun.tech`
 * domain property, so Search Console reports it with the marketing site: when
 * the tunnel is offline Cloudflare answers 502 on every path and Google records
 * each known URL as "Server error (5xx)". It must never be indexable.
 */
const DEV_HOST = "dev.kaplun.tech";

type PartnerRedirect = {
  source: string;
  destination: string;
  permanent: boolean;
  has: Array<{ type: "host"; value: string }>;
};

const PARTNER_HOST_MATCH = [{ type: "host" as const, value: PARTNER_HOST }];

/** Hosts that serve this app without being the marketing canonical. */
const NON_CANONICAL_HOSTS = [PARTNER_HOST, DEV_HOST];

/**
 * The partner subdomain is the login/dashboard surface, never a second copy of
 * the marketing site. Consolidate every marketing path on the apex host with a
 * permanent redirect; `/partners` and the app's `/_next`, `/sites` and
 * `/brand-mark` assets are intentionally left alone.
 */
const PARTNER_MARKETING_REDIRECTS: PartnerRedirect[] = [
  ...["careers", "case-studies", "compare", "guides", "news", "playbooks", "use-cases"].flatMap(
    (prefix) => [
      {
        source: `/${prefix}`,
        destination: `${MARKETING_ORIGIN}/${prefix}`,
        permanent: true,
        has: PARTNER_HOST_MATCH,
      },
      {
        source: `/${prefix}/:path*`,
        destination: `${MARKETING_ORIGIN}/${prefix}/:path*`,
        permanent: true,
        has: PARTNER_HOST_MATCH,
      },
    ],
  ),
  ...["for-creators", "privacy-policy", "talk-to-us", "webinars", "influencer-marketing-india"].map(
    (path) => ({
      source: `/${path}`,
      destination: `${MARKETING_ORIGIN}/${path}`,
      permanent: true,
      has: PARTNER_HOST_MATCH,
    }),
  ),
  ...["sitemap.xml", "robots.txt", "llms.txt", "manifest.webmanifest", "opengraph-image"].map(
    (path) => ({
      source: `/${path}`,
      destination: `${MARKETING_ORIGIN}/${path}`,
      permanent: true,
      has: PARTNER_HOST_MATCH,
    }),
  ),
];

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  // Docker self-hosting opts into standalone output; Vercel keeps the normal
  // Next.js build output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Serve AVIF/WebP where the client accepts them and keep optimised output
    // for a month; the `/_next/image` headers below mirror this lifetime.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
  },
  allowedDevOrigins,
  async redirects() {
    return [
      {
        source: "/",
        has: PARTNER_HOST_MATCH,
        destination: "/partners",
        permanent: false,
      },
      // Meta's app settings still store the older Terms URL; keep it working
      // until the Dashboard is corrected to /terms.
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      ...PARTNER_MARKETING_REDIRECTS,
    ];
  },
  async headers() {
    return [
      // Every non-canonical host under the domain property is permanently
      // noindex: the partner app is not a marketing surface, and a preview
      // tunnel must never enter the index (a dead one shows up as site-wide
      // 5xx crawl errors).
      ...NON_CANONICAL_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }]
            : []),
          // Browser revalidates each navigation with the ETag; the CDN keeps a
          // ten-minute copy plus a day of stale-while-revalidate.
          { key: "Cache-Control", value: HTML_BROWSER_CACHE },
          { key: "CDN-Cache-Control", value: HTML_CDN_CACHE },
        ],
      },
      // Production chunks are content-hashed: the browser already gets Next's
      // immutable `Cache-Control`, and this mirrors the lifetime for the edge.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/_next/static/:path*",
              headers: [
                { key: "Cache-Control", value: IMMUTABLE_CACHE },
                { key: "CDN-Cache-Control", value: IMMUTABLE_CACHE },
              ],
            },
          ]
        : []),
      // Dev chunk URLs are stable across recompiles, so a cached copy leaves an
      // open tab running a module from an older compile (e.g. an intermediate
      // edit missing an import). Cloudflare rewrites the dev server's
      // `no-cache` to a four-hour `max-age`; `no-store` on both the browser and
      // the CDN header keeps the edge out of the way as well. Production chunks
      // are content-hashed and keep the immutable policy above.
      ...(process.env.NODE_ENV === "development"
        ? [
            {
              source: "/_next/static/:path*",
              headers: [
                { key: "Cache-Control", value: "no-store, max-age=0" },
                { key: "CDN-Cache-Control", value: "no-store" },
              ],
            },
          ]
        : []),
      // Brand fonts, downloads and marks keep their long-lived policy and mirror
      // it at the edge.
      {
        source: "/sites/kaplun/fonts/:path*",
        headers: edgeAndBrowserCache(IMMUTABLE_CACHE),
      },
      {
        source: "/sites/kaplun/extras/:path*",
        headers: edgeAndBrowserCache(IMMUTABLE_CACHE),
      },
      {
        source: "/brand-mark/:path*",
        headers: edgeAndBrowserCache(IMMUTABLE_CACHE),
      },
      // Versioned favicons never change under their URL; bump the filename
      // instead of overwriting one, so caches cannot serve the old mark.
      {
        source: "/brand/:path*",
        headers: edgeAndBrowserCache(IMMUTABLE_CACHE),
      },
      // Unhashed media gets the shorter media lifetime on both browser and edge.
      {
        source: "/sites/kaplun/images/:path*",
        headers: edgeAndBrowserCache(MEDIA_CACHE),
      },
      {
        source: "/sites/kaplun/media/:path*",
        headers: edgeAndBrowserCache(MEDIA_CACHE),
      },
      {
        source: "/sites/kaplun/video/:path*",
        headers: edgeAndBrowserCache(MEDIA_CACHE),
      },
      // No callers today, but a future optimised image must not inherit HTML
      // caching once it appears.
      {
        source: "/_next/image",
        headers: edgeAndBrowserCache(IMAGE_CACHE),
      },
      {
        source: "/opengraph-image",
        headers: edgeAndBrowserCache(OG_IMAGE_CACHE),
      },
      ...["/sitemap.xml", "/robots.txt", "/llms.txt", "/manifest.webmanifest"].map((source) => ({
        source,
        headers: edgeAndBrowserCache(METADATA_CACHE),
      })),
      ...["/favicon.ico", "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-icon-180.png"].map(
        (source) => ({
          source,
          headers: edgeAndBrowserCache(ICON_CACHE),
        }),
      ),
    ];
  },
};

export default nextConfig;
