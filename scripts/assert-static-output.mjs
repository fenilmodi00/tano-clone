/**
 * Assert that the production build is fully static and that every route has
 * its HTML plus the generated SEO endpoints. Run after `next build`.
 */
import fs from "node:fs";
import path from "node:path";
import { ROUTES } from "../src/content/routes.ts";

const EXPECTED_ROUTES = 52;
const SITEMAP_EXCLUDED = { "/partners": true };
const routes = ROUTES.map((route) => route.path);
if (routes.length !== EXPECTED_ROUTES) {
  console.error(`Expected ${EXPECTED_ROUTES} routes; found ${routes.length}.`);
  process.exit(1);
}
const manifestPath = ".next/prerender-manifest.json";
if (!fs.existsSync(manifestPath)) {
  console.error(`Missing ${manifestPath}; run npm run build first.`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const dynamicRoutes = Object.keys(manifest.dynamicRoutes ?? {});
if (dynamicRoutes.length) {
  console.error(`Expected a static build; found dynamic routes: ${dynamicRoutes.join(", ")}`);
  process.exit(1);
}

const missing = [];
for (const route of routes) {
  const html =
    route === "/"
      ? path.join(".next/server/app/index.html")
      : path.join(`.next/server/app${route}.html`);
  if (!fs.existsSync(html)) missing.push(route);
}
if (missing.length) {
  console.error(`Missing prerendered HTML for ${missing.length} route(s):\n${missing.join("\n")}`);
  process.exit(1);
}

for (const file of [
  ".next/server/app/sitemap.xml.body",
  ".next/server/app/robots.txt.body",
  ".next/server/app/manifest.webmanifest.body",
  ".next/server/app/opengraph-image.body",
]) {
  if (!fs.existsSync(file)) {
    console.error(`Missing generated metadata endpoint: ${file}`);
    process.exit(1);
  }
}

const sitemap = fs.readFileSync(".next/server/app/sitemap.xml.body", "utf8");
const locCount = (sitemap.match(/<loc>/g) ?? []).length;
const expectedSitemapCount = routes.filter((route) => !SITEMAP_EXCLUDED[route]).length;
if (locCount !== expectedSitemapCount) {
  console.error(`Sitemap has ${locCount} URLs; expected ${expectedSitemapCount}.`);
  process.exit(1);
}

const robots = fs.readFileSync(".next/server/app/robots.txt.body", "utf8");
const contentSignal = /^Content-Signal: (.+)$/m.exec(robots)?.[1] ?? "";
const signals = Object.fromEntries(contentSignal.split(",").map((pair) => pair.trim().split("=")));
for (const category of ["ai-train", "search", "ai-input"]) {
  if (signals[category] !== "yes" && signals[category] !== "no") {
    console.error(`robots.txt does not declare Content-Signal ${category}=yes|no.`);
    process.exit(1);
  }
}

const homeHtml = fs.readFileSync(path.join(".next/server/app/index.html"), "utf8");
const homeIcon = "/brand/kaplun-icon-v2.ico";
if (!homeHtml.includes(`href="${homeIcon}"`)) {
  console.error(`Homepage does not declare the versioned favicon ${homeIcon}.`);
  process.exit(1);
}
if (/href="\/favicon\.ico\?favicon\./.test(homeHtml)) {
  console.error("Homepage still declares a build-salted favicon URL.");
  process.exit(1);
}

const jsonLdNodes = [
  ...homeHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
]
  .map((match) => JSON.parse(match[1]))
  .flatMap((block) => {
    const graph = block["@graph"];
    return Array.isArray(graph) ? graph : [block];
  });

const website = jsonLdNodes.find((node) => node && node["@type"] === "WebSite");
if (!website || website.name !== "Kaplun") {
  console.error(`Homepage WebSite node is missing or misnamed: ${JSON.stringify(website)}`);
  process.exit(1);
}
if (!Array.isArray(website.alternateName) || !website.alternateName.includes("Kaplun Tech")) {
  console.error("Homepage WebSite node has no branded alternateName.");
  process.exit(1);
}
if (typeof website.url !== "string" || !website.url.endsWith("/")) {
  console.error(
    `WebSite.url must be the canonical home page with a trailing slash: ${website.url}`,
  );
  process.exit(1);
}

const organization = jsonLdNodes.find((node) => node && node["@type"] === "Organization");
const logo = organization?.logo;
if (
  !logo ||
  typeof logo !== "object" ||
  logo["@type"] !== "ImageObject" ||
  typeof logo.url !== "string" ||
  !logo.url.endsWith(".png")
) {
  console.error("Organization.logo must be a raster ImageObject.");
  process.exit(1);
}

const homePage = jsonLdNodes.find(
  (node) => node && node["@type"] === "WebPage" && String(node["@id"]).endsWith("#webpage"),
);
if (!homePage) {
  console.error("Homepage WebPage entity is missing.");
  process.exit(1);
}

console.log(
  `Static output OK: ${routes.length} routes, 0 dynamic, sitemap/robots/manifest/OG present.`,
);
