import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

/**
 * AI search and user agents are the ones that decide whether Kaplun can be
 * quoted in an answer, so they are named explicitly instead of relying on "*".
 * Training crawlers are listed as well; they are allowed here, not blocked.
 *
 * Cloudflare's managed robots.txt (AI crawl control and content signals) can
 * still apply at the edge. When enabled in the Cloudflare dashboard it may
 * override or extend these rules before a request reaches the site.
 */
const AI_AND_SEARCH_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
  "Applebot",
  "Amazonbot",
  "GPTBot",
  "ClaudeBot",
];

export default function robots(): MetadataRoute.Robots {
  if (!site.allowIndexing) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_AND_SEARCH_AGENTS, allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: new URL(site.url).host,
  };
}
