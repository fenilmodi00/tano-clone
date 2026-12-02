#!/usr/bin/env node
/**
 * Crawl a running marketing build and report SEO regressions.
 *
 *   node scripts/audit-seo.mjs --base http://127.0.0.1:3000
 *   npm run seo:audit
 *
 * The report is written to `docs/seo-audit.json`. Exit code 1 means a critical
 * defect: a failed route, a bad canonical, unexpected noindex, a missing or
 * duplicate title, an H1 count other than one, a sitemap gap, or robots.txt
 * disallowing the whole site. Length, alt and internal-link findings are
 * warnings so a first crawl can still produce a useful report.
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { format } from "prettier";

const HELP = `Usage: node scripts/audit-seo.mjs [--base URL]

Crawls every route in src/content/routes.ts, checks metadata, canonicals,
robots, headings, JSON-LD, image alts, internal links, sitemap.xml and
robots.txt, then writes docs/seo-audit.json.

Options:
  --base URL   Base URL of the running build (default: http://127.0.0.1:3000)
  --help       Show this message`;

const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(HELP);
  process.exit(0);
}

const baseIndex = args.indexOf("--base");
const baseArg =
  baseIndex >= 0 && args[baseIndex + 1]
    ? args[baseIndex + 1]
    : (process.env.SEO_BASE_URL ?? "http://127.0.0.1:3000");
const base = new URL(baseArg.endsWith("/") ? baseArg : `${baseArg}/`);
const origin = base.origin;

const dedupe = (values) => [...new Set(values)];
const routes = dedupe(
  [...fs.readFileSync("src/content/routes.ts", "utf8").matchAll(/path:\s*"([^"]+)"/g)].map(
    (match) => match[1],
  ),
).sort((a, b) => a.localeCompare(b));

if (!routes.length) {
  console.error("No routes found in src/content/routes.ts.");
  process.exit(1);
}

const STATIC_PATHS = new Set([
  "/opengraph-image",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
  "/favicon.ico",
]);
const STATIC_PREFIXES = ["/_next/", "/brand-mark/", "/sites/"];
const NOINDEX_ROUTES = new Set(["/partners"]);

function collectJsonLdTypes(value, types) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const entry of value) collectJsonLdTypes(entry, types);
    return;
  }
  const type = value["@type"];
  if (typeof type === "string") types.push(type);
  else if (Array.isArray(type)) types.push(...type.filter((item) => typeof item === "string"));
  for (const child of Object.values(value)) collectJsonLdTypes(child, types);
}

function isInternalRoutePath(pathname) {
  const normalized = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return (
    STATIC_PATHS.has(normalized) || STATIC_PREFIXES.some((prefix) => normalized.startsWith(prefix))
  );
}

async function fetchText(url) {
  try {
    const response = await fetch(url, { redirect: "follow" });
    return { ok: response.ok, status: response.status, text: await response.text() };
  } catch (error) {
    return { ok: false, status: 0, text: "", error: String(error) };
  }
}

function parseRobots(text) {
  const groups = [];
  let current = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      if (!current || current.directives.length) {
        current = { agents: [], directives: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === "allow" || key === "disallow" || key === "sitemap")) {
      current.directives.push(`${key}: ${value}`);
    }
  }
  const star = groups.find((group) => group.agents.includes("*"));
  return {
    disallowAll: Boolean(star?.directives.some((line) => /^disallow:\s*\/\s*$/.test(line))),
    hasSitemap: /^sitemap:\s*https?:\/\//im.test(text),
    groups,
  };
}

async function auditRoute(browser, route) {
  const url = new URL(route, base).href;
  const issues = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(15_000);

  try {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20_000 });
    const status = response?.status() ?? 0;
    if (status !== 200) {
      issues.push({ severity: "critical", type: "status", message: `HTTP ${status}` });
    }

    const meta = await page.evaluate(() => {
      const text = (selector) => document.querySelector(selector)?.textContent?.trim() ?? "";
      const attr = (selector, name) =>
        document.querySelector(selector)?.getAttribute(name)?.trim() ?? "";
      const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (node) => node.textContent ?? "",
      );
      const h1s = [...document.querySelectorAll("h1")].map(
        (node) => node.textContent?.trim() ?? "",
      );
      const images = [...document.querySelectorAll("img")];
      const links = [...document.querySelectorAll("a[href]")]
        .map((node) => node.getAttribute("href") ?? "")
        .filter(Boolean);
      return {
        title: text("title"),
        description: attr('meta[name="description"]', "content"),
        canonical: attr('link[rel="canonical"]', "href"),
        robots: attr('meta[name="robots"]', "content"),
        h1s,
        jsonLd,
        imageCount: images.length,
        imagesMissingAlt: images.filter((image) => !image.hasAttribute("alt")).length,
        links,
      };
    });

    const jsonLdTypes = [];
    let invalidJsonLd = 0;
    for (const raw of meta.jsonLd) {
      try {
        collectJsonLdTypes(JSON.parse(raw), jsonLdTypes);
      } catch {
        invalidJsonLd += 1;
      }
    }

    if (!meta.title) {
      issues.push({ severity: "critical", type: "title", message: "Missing title" });
    } else if (meta.title.length < 10 || meta.title.length > 65) {
      issues.push({
        severity: "warning",
        type: "title-length",
        message: `${meta.title.length} characters`,
      });
    }

    if (!meta.description) {
      issues.push({ severity: "warning", type: "description", message: "Missing description" });
    } else if (meta.description.length < 70 || meta.description.length > 165) {
      issues.push({
        severity: "warning",
        type: "description-length",
        message: `${meta.description.length} characters`,
      });
    }

    if (!meta.canonical) {
      issues.push({ severity: "critical", type: "canonical", message: "Missing canonical" });
    } else {
      try {
        const canonical = new URL(meta.canonical, base);
        const expectedPath = route === "/" ? "/" : route;
        const pathMatches =
          canonical.pathname === expectedPath ||
          (expectedPath !== "/" && canonical.pathname === `${expectedPath}/`);
        if (!pathMatches) {
          issues.push({
            severity: "critical",
            type: "canonical-path",
            message: `${canonical.pathname} != ${expectedPath}`,
          });
        }
        if (canonical.origin !== origin) {
          issues.push({
            severity: "warning",
            type: "canonical-origin",
            message: `${canonical.origin} != ${origin}`,
          });
        }
        if (canonical.protocol !== "https:" && origin.startsWith("https:")) {
          issues.push({
            severity: "critical",
            type: "canonical-protocol",
            message: canonical.protocol,
          });
        }
      } catch {
        issues.push({ severity: "critical", type: "canonical", message: "Unparseable canonical" });
      }
    }

    const noindex = /noindex/i.test(meta.robots);
    if (noindex && !NOINDEX_ROUTES.has(route)) {
      issues.push({
        severity: "critical",
        type: "noindex",
        message: "Unexpected noindex on an indexable route",
      });
    }
    if (!noindex && NOINDEX_ROUTES.has(route)) {
      issues.push({ severity: "warning", type: "indexable", message: "Expected noindex" });
    }

    if (meta.h1s.length !== 1) {
      issues.push({
        severity: "critical",
        type: "h1-count",
        message: `${meta.h1s.length} H1 elements`,
      });
    }

    if (invalidJsonLd) {
      issues.push({
        severity: "warning",
        type: "json-ld",
        message: `${invalidJsonLd} unparseable block(s)`,
      });
    }

    if (meta.imagesMissingAlt) {
      issues.push({
        severity: "warning",
        type: "image-alt",
        message: `${meta.imagesMissingAlt} of ${meta.imageCount} images missing alt`,
      });
    }

    const routeSet = new Set(routes);
    const badLinks = [];
    const absoluteInternal = [];
    for (const href of meta.links) {
      if (href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) continue;
      let link;
      try {
        link = new URL(href, base);
      } catch {
        continue;
      }
      if (link.origin !== origin && /^(www\.)?kaplun\.tech$/i.test(link.hostname)) {
        absoluteInternal.push(link.pathname);
        continue;
      }
      if (link.origin !== origin) continue;
      const pathname =
        link.pathname !== "/" && link.pathname.endsWith("/")
          ? link.pathname.slice(0, -1)
          : link.pathname;
      if (!routeSet.has(pathname) && !isInternalRoutePath(pathname)) badLinks.push(pathname);
    }
    if (badLinks.length) {
      issues.push({
        severity: "warning",
        type: "internal-links",
        message: dedupe(badLinks).slice(0, 8).join(", "),
      });
    }
    if (absoluteInternal.length) {
      issues.push({
        severity: "warning",
        type: "absolute-internal-links",
        message: dedupe(absoluteInternal).slice(0, 8).join(", "),
      });
    }

    return {
      route,
      url,
      status,
      title: meta.title,
      titleLength: meta.title.length,
      description: meta.description,
      descriptionLength: meta.description.length,
      canonical: meta.canonical,
      robots: meta.robots,
      h1: meta.h1s,
      jsonLdTypes: dedupe(jsonLdTypes),
      imageCount: meta.imageCount,
      imageAlts: meta.imageCount - meta.imagesMissingAlt,
      issues,
    };
  } catch (error) {
    issues.push({ severity: "critical", type: "request", message: String(error) });
    return { route, url, status: 0, issues };
  } finally {
    await page.close();
  }
}

async function pool(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await task(items[index], index);
      }
    }),
  );
  return results;
}

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
let results;
try {
  results = await pool(routes, 3, (route) => auditRoute(browser, route));
} finally {
  await browser.close();
}

const titleCounts = new Map();
for (const result of results) {
  if (!result.title) continue;
  titleCounts.set(result.title, (titleCounts.get(result.title) ?? 0) + 1);
}
for (const result of results) {
  if (result.title && titleCounts.get(result.title) > 1) {
    result.issues.push({
      severity: "critical",
      type: "duplicate-title",
      message: `Shared by ${titleCounts.get(result.title)} routes`,
    });
  }
}

const robots = parseRobots((await fetchText(`${origin}/robots.txt`)).text);
const sitemap = await fetchText(`${origin}/sitemap.xml`);
const sitemapPaths = new Set(
  [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
    try {
      return new URL(match[1]).pathname;
    } catch {
      return match[1];
    }
  }),
);
const sitemapMissing = routes.filter((route) => {
  if (route === "/partners") return false;
  return !sitemapPaths.has(route);
});

const globalIssues = [];
if (robots.disallowAll) {
  globalIssues.push({ severity: "critical", type: "robots", message: "robots.txt disallows /" });
}
if (!robots.hasSitemap) {
  globalIssues.push({
    severity: "warning",
    type: "robots",
    message: "robots.txt does not reference a sitemap",
  });
}
if (!sitemap.ok) {
  globalIssues.push({
    severity: "critical",
    type: "sitemap",
    message: `HTTP ${sitemap.status}`,
  });
}
if (sitemapMissing.length) {
  globalIssues.push({
    severity: "critical",
    type: "sitemap-gap",
    message: sitemapMissing.join(", "),
  });
}

const allIssues = [
  ...globalIssues,
  ...results.flatMap((result) => result.issues.map((issue) => ({ route: result.route, ...issue }))),
];
const criticalCount = allIssues.filter((issue) => issue.severity === "critical").length;

const report = {
  generatedAt: new Date().toISOString(),
  base: origin,
  routeCount: routes.length,
  summary: {
    critical: criticalCount,
    warnings: allIssues.filter((issue) => issue.severity === "warning").length,
    noindexRoutes: results.filter((result) => /noindex/i.test(result.robots ?? "")).length,
    sitemapUrls: sitemapPaths.size,
    robotsDisallowAll: robots.disallowAll,
  },
  robots: { disallowAll: robots.disallowAll, hasSitemap: robots.hasSitemap },
  sitemap: { ok: sitemap.ok, status: sitemap.status, missing: sitemapMissing },
  routes: results,
  issues: allIssues,
};

fs.mkdirSync("docs", { recursive: true });
const reportJson = await format(`${JSON.stringify(report, null, 2)}\n`, {
  parser: "json",
  filepath: "docs/seo-audit.json",
});
fs.writeFileSync("docs/seo-audit.json", reportJson);

console.log(`SEO audit: ${routes.length} routes at ${origin}`);
console.log(
  `${criticalCount} critical, ${report.summary.warnings} warnings, sitemap ${report.summary.sitemapUrls} URLs`,
);
for (const issue of allIssues) {
  const location = issue.route ? issue.route.padEnd(52) : "(site)".padEnd(52);
  console.log(`${location} ${issue.severity.padEnd(8)} ${issue.type.padEnd(22)} ${issue.message}`);
}
console.log("Wrote docs/seo-audit.json");

if (criticalCount > 0) process.exitCode = 1;
