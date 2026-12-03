/**
 * Deployment-level site configuration.
 *
 * The production marketing host is indexable by default so AI search can cite
 * it. Preview and local builds stay out of the index unless explicitly allowed;
 * `NEXT_PUBLIC_ALLOW_INDEXING=false` is the kill switch for any host.
 */
const isProduction = process.env.VERCEL_ENV === "production";

const allowIndexing =
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "false"
    ? false
    : process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" || isProduction;

const fallbackUrl = isProduction
  ? "https://kaplun.tech"
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const site = {
  name: "Kaplun",
  shortName: "Kaplun",
  tagline: "The Creator Advertising Platform",
  positioning: "Managed, AI-led influencer marketing for Indian D2C brands",
  description:
    "Kaplun is India's AI-led influencer marketing platform. Discover creators, run collaborations and measure what sells, with AI handling sourcing, outreach and reporting.",
  market: "IN",
  areaServed: "India",
  /** Set NEXT_PUBLIC_SITE_URL to the canonical deployment origin. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? fallbackUrl).replace(/\/+$/, ""),
  locale: "en_IN",
  themeColor: "#0e0d0c",
  backgroundColor: "#0e0d0c",
  /** Production is indexable; preview/dev is opt-in; explicit "false" kills it. */
  allowIndexing,
  /** Fixed so sitemap builds are reproducible. */
  contentUpdatedAt: "2026-12-02",
} as const;

export function absoluteUrl(path: string): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
