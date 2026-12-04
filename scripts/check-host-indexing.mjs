#!/usr/bin/env node
/**
 * Indexing gate for every host that answers under the marketing domain.
 *
 * `kaplun.tech` is verified in Search Console as a Domain property, so all of
 * its subdomains share one coverage report. A host that serves the site without
 * the canonical origin, or a preview host that is offline, therefore shows up as
 * a site-wide crawl problem: the `dev.kaplun.tech` local tunnel answered 502 on
 * every path while it was down, and Google listed each URL it knew there as
 * "Server error (5xx)".
 *
 *   npm run verify:indexing                              # live kaplun.tech
 *   npm run verify:indexing -- --origin http://127.0.0.1:3000
 *
 * Live mode crawls the sitemap, checks robots.txt and probes every host under
 * the domain. Local mode sends each guarded host as a `Host` header to the
 * running server, which proves the next.config.ts rule without touching DNS.
 * Exit code 1 means a host is crawlable and indexable, answers 5xx, or the
 * sitemap lists a URL a crawler has to follow a redirect from.
 */
import http from "node:http";
import https from "node:https";

const DEFAULT_ORIGIN = "https://kaplun.tech";
const USER_AGENT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
/** Hosts inside the domain property that are not the marketing canonical. */
const GUARDED_HOSTS = ["dev.kaplun.tech", "partners.kaplun.tech"];
/** Hosts whose consolidation is handled at the edge, so only a live run sees them. */
const EDGE_HOSTS = ["www.kaplun.tech"];
const LOCAL_HOSTNAMES = new Set(["127.0.0.1", "localhost", "::1"]);
const MAX_HOPS = 4;

function resolveOrigin(argv) {
  const inline = argv.find((arg) => arg.startsWith("--origin="));
  if (inline) return inline.slice("--origin=".length);
  const flag = argv.indexOf("--origin");
  if (flag !== -1) return argv[flag + 1] ?? "";
  return process.env.SEO_ORIGIN ?? DEFAULT_ORIGIN;
}

/** `--host name` (repeatable) probes an explicit host instead of the built-in list. */
function resolveHosts(argv) {
  const hosts = [];
  argv.forEach((arg, index) => {
    if (arg === "--host" && argv[index + 1] && !argv[index + 1].startsWith("--")) {
      hosts.push(argv[index + 1]);
    }
    if (arg.startsWith("--host=")) hosts.push(arg.slice("--host=".length));
  });
  return hosts;
}

const rawOrigin = resolveOrigin(process.argv.slice(2)).replace(/\/+$/, "");
let base;
try {
  base = new URL(rawOrigin);
} catch {
  console.error(`FAIL invalid origin "${rawOrigin}" (use --origin or SEO_ORIGIN)`);
  process.exit(1);
}

const canonicalOrigin = base.origin;
const live = !LOCAL_HOSTNAMES.has(base.hostname);
const failures = [];
let passes = 0;

function report(label, problem) {
  if (!problem) {
    passes += 1;
    console.log(`PASS ${label}`);
    return;
  }
  failures.push(label);
  console.log(`FAIL ${label}`);
  console.log(`     ${problem}`);
}

/** One request. `hostHeader` is only set when a local server must see the host. */
function requestOnce(url, hostHeader, collectBody = false) {
  return new Promise((resolve) => {
    const target = new URL(url);
    const client = target.protocol === "https:" ? https : http;
    const headers = { "user-agent": USER_AGENT, accept: "text/html,application/xml,*/*" };
    if (hostHeader) headers.host = hostHeader;
    const req = client.request(
      {
        method: "GET",
        hostname: target.hostname,
        port: target.port || (target.protocol === "https:" ? 443 : 80),
        path: `${target.pathname}${target.search}`,
        headers,
        timeout: 20_000,
      },
      (res) => {
        let body = "";
        if (collectBody) res.setEncoding("utf8");
        else res.resume();
        res.on("data", (chunk) => {
          if (collectBody) body += chunk;
        });
        res.on("end", () =>
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            location: res.headers.location,
            body,
          }),
        );
      },
    );
    req.on("timeout", () => req.destroy(new Error("timed out")));
    req.on("error", (error) => resolve({ status: 0, headers: {}, body: "", error: error.message }));
    req.end();
  });
}

/** Follow the redirect chain, keeping the `Host` override for a local server. */
async function follow(startUrl, hostHeader, collectBody = false) {
  let current = startUrl;
  const chain = [];
  for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
    const localHop = new URL(current).host === base.host;
    const response = await requestOnce(current, localHop ? hostHeader : undefined, collectBody);
    if (response.error) return { chain, final: response, url: current };
    chain.push(`${response.status} ${new URL(current).pathname}`);
    if (!(response.status >= 300 && response.status < 400 && response.location)) {
      return { chain, final: response, url: current };
    }
    current = new URL(response.location, current).href;
  }
  return { chain, final: { status: 0, headers: {}, body: "" }, url: current };
}

/** A host passes when a crawler cannot index it, or can only reach the canonical origin. */
function verdict(result) {
  const { final, url, chain } = result;
  const via = chain.length > 1 ? ` (${chain.join(" -> ")})` : "";
  if (final.error) return `unreachable: ${final.error}`;
  if (final.status >= 500)
    return `HTTP ${final.status}${via}: Google records every URL it knows here as a crawl error; remove, repoint or gate this host`;
  if (final.status === 401 || final.status === 403) return null;
  if (final.status === 404 || final.status === 410) return null;
  if (final.status >= 300 && final.status < 400)
    return `HTTP ${final.status}${via}: redirect chain did not settle`;
  if (final.status >= 200 && final.status < 300) {
    const robots = String(final.headers["x-robots-tag"] ?? "");
    if (/noindex/i.test(robots)) return null;
    // Redirecting onto the canonical origin is the other correct consolidation.
    if (chain.length > 1 && new URL(url).origin === canonicalOrigin) return null;
    return `HTTP ${final.status}${via}: indexable copy of the site without X-Robots-Tag noindex`;
  }
  return `unexpected HTTP ${final.status}${via}`;
}

if (live) {
  const sitemap = await follow(`${canonicalOrigin}/sitemap.xml`, undefined, true);
  if (sitemap.final.status !== 200) {
    report("sitemap.xml", `HTTP ${sitemap.final.status}: no crawl entry point for the site`);
  } else {
    const paths = [...sitemap.final.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
      match[1].trim(),
    );
    const offHost = paths.filter((path) => !path.startsWith(`${canonicalOrigin}/`));
    const problems = [];
    for (const path of paths.filter((path) => !offHost.includes(path))) {
      const result = await follow(path);
      if (result.final.status !== 200 || result.chain.length > 1) {
        problems.push(`${path} -> ${result.chain.join(" -> ") || result.final.status}`);
      }
    }
    const detail = [
      offHost.length ? `${offHost.length} URL(s) outside ${canonicalOrigin}: ${offHost[0]}` : "",
      problems.length
        ? `${problems.length} of ${paths.length} URL(s) not a direct 200: ${problems.slice(0, 5).join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("; ");
    report(`sitemap.xml (${paths.length} URLs)`, detail || null);
  }

  const robots = await follow(`${canonicalOrigin}/robots.txt`, undefined, true);
  if (robots.final.status !== 200) {
    report("robots.txt", `HTTP ${robots.final.status}: crawlers cannot read the rules`);
  } else {
    const disallowsAll = /^\s*Disallow:\s*\/\s*$/im.test(robots.final.body);
    report("robots.txt", disallowsAll ? "Disallow: / blocks the whole site" : null);
  }
}

const extraHosts = resolveHosts(process.argv.slice(2));
const guardedHosts = extraHosts.length ? extraHosts : GUARDED_HOSTS;

for (const host of live
  ? [...guardedHosts, ...(extraHosts.length ? [] : EDGE_HOSTS)]
  : guardedHosts) {
  const url = live ? `https://${host}/` : `${canonicalOrigin}/`;
  report(host, verdict(await follow(url, live ? undefined : host)));
}

const canonical = await follow(`${canonicalOrigin}/`);
const canonicalRobots = String(canonical.final.headers["x-robots-tag"] ?? "");
report(
  `canonical host ${canonicalOrigin}`,
  canonical.final.status !== 200
    ? `HTTP ${canonical.final.status}: the marketing origin is down`
    : /noindex/i.test(canonicalRobots)
      ? `X-Robots-Tag "${canonicalRobots}" on the canonical origin: indexing is switched off`
      : null,
);

if (failures.length > 0) {
  console.error(
    `\n${failures.length} host check${failures.length === 1 ? "" : "s"} failed against ${canonicalOrigin}`,
  );
  process.exitCode = 1;
} else {
  console.log(`\nAll ${passes} host checks passed against ${canonicalOrigin}`);
}
