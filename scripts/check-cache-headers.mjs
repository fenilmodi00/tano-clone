#!/usr/bin/env node
/**
 * Cache-header gate for a production server.
 *
 * The policies asserted here live in next.config.ts. Run it against `next start`
 * (or a deployed origin) and override the base with CACHE_CHECK_BASE or --base:
 *
 *   npm run build && npm run start
 *   npm run verify:cache
 *   npm run verify:cache -- --base https://kaplun.tech
 */

const DEFAULT_BASE = "http://127.0.0.1:3000";

function resolveBase(argv) {
  const inline = argv.find((arg) => arg.startsWith("--base="));
  if (inline) return inline.slice("--base=".length);
  const flag = argv.indexOf("--base");
  if (flag !== -1) return argv[flag + 1] ?? "";
  return process.env.CACHE_CHECK_BASE ?? DEFAULT_BASE;
}

const base = resolveBase(process.argv.slice(2)).replace(/\/+$/, "");

try {
  new URL(base);
} catch {
  console.error(`FAIL invalid base URL "${base}" (use CACHE_CHECK_BASE or --base)`);
  process.exit(1);
}

const failures = [];
let passes = 0;

function report(label, problems) {
  if (problems.length === 0) {
    passes += 1;
    console.log(`PASS ${label}`);
    return;
  }
  failures.push(label);
  console.log(`FAIL ${label}`);
  for (const problem of problems) console.log(`     ${problem}`);
}

/** Expect both the browser and the CDN to see the same value. */
const both = (includes) =>
  ["cache-control", "cdn-cache-control"].map((header) => ({ header, includes }));

const SECURITY_HEADERS = [
  { header: "x-content-type-options", includes: ["nosniff"] },
  { header: "x-frame-options", includes: ["deny"] },
  { header: "referrer-policy", includes: ["strict-origin-when-cross-origin"] },
  { header: "permissions-policy", includes: ["camera=()", "microphone=()", "geolocation=()"] },
  { header: "cross-origin-opener-policy", includes: ["same-origin"] },
  { header: "strict-transport-security", includes: ["max-age=63072000", "includeSubDomains"] },
];

async function check(label, target, expectations) {
  const url = target.startsWith("http") ? target : `${base}${target}`;
  let res;
  try {
    res = await fetch(url, { cache: "no-store", redirect: "follow" });
  } catch (error) {
    report(label, [`request failed: ${error.message}`]);
    return null;
  }
  if (!res.ok) {
    report(label, [`GET ${url} returned ${res.status} ${res.statusText}`]);
    await res.body?.cancel();
    return null;
  }

  const problems = [];
  for (const { header, includes } of expectations) {
    const actual = res.headers.get(header);
    if (actual === null) {
      problems.push(`${header}: missing; expected it to include ${includes.join(", ")}`);
      continue;
    }
    const value = actual.toLowerCase();
    const missing = includes.filter((token) => !value.includes(token.toLowerCase()));
    if (missing.length > 0) {
      problems.push(`${header}: expected it to include ${missing.join(", ")}; actual "${actual}"`);
    }
  }
  report(label, problems);
  return res;
}

const root = await check("GET /", "/", [
  ...SECURITY_HEADERS,
  { header: "cache-control", includes: ["max-age=0", "must-revalidate"] },
  { header: "cdn-cache-control", includes: ["max-age=600", "stale-while-revalidate=86400"] },
]);

if (root) {
  const html = await root.text();
  const chunk = html.match(/<script\b[^>]*\bsrc="([^"]*\/_next\/static\/[^"]+)"/i)?.[1];
  if (!chunk) {
    report("GET /_next/static/*", ["no _next/static script src found in the / HTML"]);
  } else {
    const src = chunk.replaceAll("&amp;", "&");
    await check(
      "GET /_next/static/*",
      new URL(src, `${base}/`).href,
      both(["max-age=31536000", "immutable"]),
    );
  }
}

await check(
  "GET /sites/kaplun/fonts/ABCWhyte-Book.woff2",
  "/sites/kaplun/fonts/ABCWhyte-Book.woff2",
  both(["max-age=31536000", "immutable"]),
);

await check(
  "GET /sites/kaplun/images/kaplun-2.png",
  "/sites/kaplun/images/kaplun-2.png",
  both(["max-age=604800", "stale-while-revalidate=86400", "stale-if-error=604800"]),
);

await check(
  "GET /opengraph-image",
  "/opengraph-image",
  both(["max-age=86400", "stale-while-revalidate=604800"]),
);

for (const path of ["/sitemap.xml", "/llms.txt", "/manifest.webmanifest"]) {
  await check(`GET ${path}`, path, both(["max-age=3600", "stale-while-revalidate=86400"]));
}

// Vercel pins the browser Cache-Control for the generated robots metadata route
// to four hours; the CDN header still carries our one-hour policy. Treat the CDN
// header as authoritative here so the check works on local and Vercel origins.
await check("GET /robots.txt", "/robots.txt", [
  { header: "cdn-cache-control", includes: ["max-age=3600", "stale-while-revalidate=86400"] },
  { header: "cache-control", includes: ["stale-while-revalidate=86400"] },
]);

for (const path of [
  "/favicon.ico",
  "/icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-icon-180.png",
]) {
  await check(`GET ${path}`, path, both(["max-age=604800", "stale-while-revalidate=604800"]));
}

// Versioned brand icons are immutable for a year; the filename carries the
// cache bust, so overwriting one of these files would be a bug.
for (const path of [
  "/brand/kaplun-icon-v2.ico",
  "/brand/kaplun-icon-v2-192.png",
  "/brand/kaplun-icon-v2-512.png",
  "/brand/kaplun-apple-icon-v2-180.png",
]) {
  await check(`GET ${path}`, path, both(["max-age=31536000", "immutable"]));
}

if (failures.length > 0) {
  console.error(
    `\n${failures.length} cache check${failures.length === 1 ? "" : "s"} failed against ${base}`,
  );
  process.exitCode = 1;
} else {
  console.log(`\nAll ${passes} cache checks passed against ${base}`);
}
