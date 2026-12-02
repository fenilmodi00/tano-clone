#!/usr/bin/env node
/**
 * Runtime consent gate for a production server.
 *
 * Asserts the first-visit banner, reject/accept/customise flows, the stored
 * cookie, the privacy-policy disclosure, and that no consent-gated tag script
 * is present before a grant.
 *
 *   npm run build && npm run start
 *   npm run verify:consent
 *   npm run verify:consent -- --base https://kaplun.tech
 */

import { chromium } from "playwright";

const DEFAULT_BASE = "http://127.0.0.1:3000";

function resolveBase(argv) {
  const inline = argv.find((arg) => arg.startsWith("--base="));
  if (inline) return inline.slice("--base=".length);
  const flag = argv.indexOf("--base");
  if (flag !== -1) return argv[flag + 1] ?? "";
  return process.env.CONSENT_CHECK_BASE ?? DEFAULT_BASE;
}

const base = resolveBase(process.argv.slice(2)).replace(/\/+$/, "");
const TAG_SCRIPT_SELECTOR = [
  'script[src*="googletagmanager"]',
  'script[src*="facebook.net"]',
  'script[src*="rb2b"]',
  "script[data-consent-script]",
].join(",");
const failures = [];
let checks = 0;

function check(label, condition, detail = "") {
  checks += 1;
  if (condition) {
    console.log(`PASS ${label}`);
    return;
  }
  failures.push(label);
  console.log(`FAIL ${label}${detail ? ` — ${detail}` : ""}`);
}

function parseConsentCookie(cookies) {
  const cookie = cookies.find((item) => item.name === "kaplun_consent");
  if (!cookie) return null;
  try {
    return JSON.parse(decodeURIComponent(cookie.value));
  } catch {
    return { malformed: cookie.value };
  }
}

async function consentCookie(context) {
  return parseConsentCookie(await context.cookies(base));
}

async function tagScripts(page) {
  return page.evaluate(
    (selector) => document.querySelectorAll(selector).length,
    TAG_SCRIPT_SELECTOR,
  );
}

async function firstPartyCookies(context, pattern) {
  return (await context.cookies(base)).filter((cookie) => pattern.test(cookie.name));
}

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  // 1. First visit: summary, no non-essential cookies or tag scripts.
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#consent-region", { state: "visible" });

    const state = await consentCookie(context);
    check("first visit has no consent cookie", state === null);
    check("first visit shows the summary", await page.locator("#consent-region").isVisible());
    check("first visit has no tag script", (await tagScripts(page)) === 0);
    check(
      "first visit sets no analytics cookie",
      (await firstPartyCookies(context, /^_ga/)).length === 0,
    );
    check(
      "first visit sets no Meta cookie",
      (await firstPartyCookies(context, /^_fbp|^_fbc/)).length === 0,
    );

    await page.getByRole("button", { name: "Reject", exact: true }).click();
    await page.waitForSelector("#consent-region", { state: "hidden" });
    const rejected = await consentCookie(context);
    check(
      "reject stores analytics=false and marketing=false",
      rejected?.analytics === false && rejected?.marketing === false,
      JSON.stringify(rejected),
    );
    check("reject leaves no tag script", (await tagScripts(page)) === 0);
    const cookie = (await context.cookies(base)).find((item) => item.name === "kaplun_consent");
    check(
      "consent cookie is host-wide and Lax",
      cookie?.path === "/" && cookie?.sameSite === "Lax",
    );

    await page.getByRole("button", { name: "Cookie settings" }).click();
    await page.waitForSelector("#consent-region", { state: "visible" });
    check(
      "reopen shows stored preferences",
      (await page.locator("#consent-region").getAttribute("data-view")) === "preferences",
    );
    const analytics = page.locator('#consent-region input[type="checkbox"]').nth(1);
    const marketing = page.locator('#consent-region input[type="checkbox"]').nth(2);
    check("reopen reflects rejected analytics", !(await analytics.isChecked()));
    check("reopen reflects rejected marketing", !(await marketing.isChecked()));

    await page.getByRole("button", { name: "Accept all" }).click();
    await page.waitForSelector("#consent-region", { state: "hidden" });
    const accepted = await consentCookie(context);
    check(
      "accept all stores both grants",
      accepted?.analytics === true && accepted?.marketing === true,
      JSON.stringify(accepted),
    );

    await page.reload({ waitUntil: "domcontentloaded" });
    check(
      "stored grant suppresses the banner",
      (await page.locator("#consent-region").count()) === 0,
    );
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await page.waitForSelector("#consent-region", { state: "visible" });
    check(
      "stored grant pre-checks analytics",
      await page.locator('#consent-region input[type="checkbox"]').nth(1).isChecked(),
    );
    check(
      "stored grant pre-checks marketing",
      await page.locator('#consent-region input[type="checkbox"]').nth(2).isChecked(),
    );

    await page.getByRole("button", { name: "Reject all" }).click();
    await page.waitForSelector("#consent-region", { state: "hidden" });
    await page.waitForTimeout(500);
    const withdrawn = await consentCookie(context);
    check(
      "withdrawal stores both denials",
      withdrawn?.analytics === false && withdrawn?.marketing === false,
      JSON.stringify(withdrawn),
    );
    if (!(await page.locator("#consent-region").count())) {
      check("withdrawal leaves no tag script after reload", (await tagScripts(page)) === 0);
    }
    await context.close();
  }

  // 2. Customise analytics only; no marketing tag.
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#consent-region", { state: "visible" });
    await page.getByRole("button", { name: "Customise" }).click();
    const analytics = page.locator('#consent-region input[type="checkbox"]').nth(1);
    const marketing = page.locator('#consent-region input[type="checkbox"]').nth(2);
    check("customise leaves analytics unchecked", !(await analytics.isChecked()));
    check("customise leaves marketing unchecked", !(await marketing.isChecked()));
    await analytics.check();
    await page.getByRole("button", { name: "Save choices" }).click();
    await page.waitForSelector("#consent-region", { state: "hidden" });
    const custom = await consentCookie(context);
    check(
      "save choices stores analytics-only",
      custom?.analytics === true && custom?.marketing === false,
      JSON.stringify(custom),
    );
    check("analytics-only loads no marketing script", (await tagScripts(page)) === 0);
    await context.close();
  }

  // 3. Privacy policy lists the cookies and reopens settings.
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/privacy-policy`, { waitUntil: "domcontentloaded" });
    const table = page.locator("table", { hasText: "kaplun_consent" });
    check("privacy policy renders the cookie table", (await table.count()) === 1);
    check("cookie table names the GA cookie", (await table.innerText()).includes("_ga"));
    await page.getByRole("button", { name: "Cookie settings" }).last().click();
    await page.waitForSelector("#consent-region", { state: "visible" });
    check(
      "privacy policy opens cookie settings",
      await page.locator("#consent-region").isVisible(),
    );
    await context.close();
  }

  // 4. Legacy localStorage choice migrates without showing the banner.
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.localStorage.setItem("consent", "accepted");
    });
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    const migrated = await consentCookie(context);
    check(
      "legacy accepted migrates to both grants",
      migrated?.analytics === true && migrated?.marketing === true,
      JSON.stringify(migrated),
    );
    check(
      "legacy migration suppresses the banner",
      (await page.locator("#consent-region").count()) === 0,
    );
    const legacy = await page.evaluate(() => window.localStorage.getItem("consent"));
    check("legacy localStorage key is removed", legacy === null);
    await context.close();
  }
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(
    `\n${failures.length} consent check${failures.length === 1 ? "" : "s"} failed (${checks} assertions)`,
  );
  process.exitCode = 1;
} else {
  console.log(`\nAll ${checks} consent checks passed against ${base}`);
}
