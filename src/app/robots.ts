import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

/**
 * AI search and user agents are the ones that decide whether Kaplun can be
 * quoted in an answer, so they are named explicitly instead of relying on "*".
 * Training crawlers are listed as well; they are allowed here, not blocked.
 *
 * Content Signals (https://contentsignals.org) state the same policy for AI
 * use that does not come from a named crawler: training, search indexing and
 * AI input (grounding and generated answers) are all permitted. Preview builds
 * deny crawling outright, so they declare the opposite preference.
 *
 * Cloudflare's managed robots.txt can still apply at the edge; managed robots
 * is disabled on the kaplun.tech zone so this origin file is authoritative.
 * Re-enabling it in the dashboard would add a competing set of directives.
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

/** Category values documented at https://contentsignals.org/#categories. */
const CONTENT_SIGNAL_ALLOW = "ai-train=yes, search=yes, ai-input=yes";
const CONTENT_SIGNAL_DENY = "ai-train=no, search=no, ai-input=no";

export default function robots(): MetadataRoute.Robots {
  if (!site.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
        other: { "Content-Signal": CONTENT_SIGNAL_DENY },
      },
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        other: { "Content-Signal": CONTENT_SIGNAL_ALLOW },
      },
      {
        userAgent: AI_AND_SEARCH_AGENTS,
        allow: "/",
        other: { "Content-Signal": CONTENT_SIGNAL_ALLOW },
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: new URL(site.url).host,
  };
}
