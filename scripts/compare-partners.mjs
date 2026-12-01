#!/usr/bin/env node
/**
 * Compare the partners chooser (live source `/` vs local `/partners`).
 *
 *   node scripts/compare-partners.mjs
 *   node scripts/compare-partners.mjs --width 1365 --keep-shots
 *
 * The source is a standalone light-ground page; the local route reuses the
 * Kaplun shell but hides its header/footer. Only the brand mark and the brand
 * word inside the h1 are masked from the pixel diff.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const SOURCE = "https://partners.tano.ai/";
const LOCAL = "http://127.0.0.1:3000/partners";
const OUT = "docs/verify/partners";
const WIDTHS = [1365, 1568, 1024, 640, 390];
const HEIGHTS = { 1365: 768, 1568: 900, 1024: 768, 640: 900, 390: 844 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const onlyWidth = args.includes("--width") ? Number(args[args.indexOf("--width") + 1]) : null;
const sourceOnly = args.includes("--source-only");
const quiet = args.includes("--quiet");

const SELECTORS = {
  main: ["main", ".pnt-main"],
  mark: ["main > svg", ".pnt-mark"],
  title: ["h1", ".pnt-title"],
  intro: ["h1 + p", ".pnt-sub"],
  grid: ["main > div:nth-of-type(2)", ".pnt-grid"],
  cards: ["main a", ".pnt-card"],
  cardTitle: ["main a h2", ".pnt-card-title"],
  cardBody: ["main a h2 + p", ".pnt-card-body"],
  icon: ["main a span.size-11", ".pnt-icon"],
  eyebrow: ["main a .flex span:nth-child(2)", ".pnt-eyebrow"],
  foot: ["main a > div:last-child", ".pnt-card-foot"],
  arrow: ["main a > div:last-child > span:last-child", ".pnt-arrow"],
  cardCopy: ["main a > div:first-child", ".pnt-card > div:first-child"],
  rule: [".tano-partner > span", ".pnt-rule"],
};

function snapshot(payload) {
  const { side, selectors: SELECTORS } = payload;
  const cs = (el) => {
    if (!el) return null;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      rect: {
        x: +r.x.toFixed(2),
        y: +r.y.toFixed(2),
        w: +r.width.toFixed(2),
        h: +r.height.toFixed(2),
      },
      color: c.color,
      bg: c.backgroundColor,
      radius: c.borderRadius,
      pad: c.padding,
      font: c.fontFamily,
      size: c.fontSize,
      weight: c.fontWeight,
      lh: c.lineHeight,
      ls: c.letterSpacing,
      transform: c.transform,
      translate: c.translate,
      shadow: c.boxShadow,
    };
  };
  const value = (side, key) => {
    const [src, loc] = SELECTORS[key];
    if (key === "cards")
      return [...document.querySelectorAll(side === "source" ? src : loc)].map(cs);
    return cs(document.querySelector(side === "source" ? src : loc));
  };
  return {
    side,
    ...Object.fromEntries(Object.keys(SELECTORS).map((key) => [key, value(side, key)])),
  };
}

async function openSide(browser, side, width) {
  const context = await browser.newContext({
    viewport: { width, height: HEIGHTS[width], deviceScaleFactor: 1 },
    isMobile: false,
    hasTouch: false,
    locale: "en-GB",
    reducedMotion: "no-preference",
    colorScheme: "light",
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const clean = () => {
      document.querySelectorAll(".wire-consent, nextjs-portal").forEach((el) => el.remove());
    };
    const observer = new MutationObserver(clean);
    observer.observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", clean, { once: true });
  });
  await page.goto(side === "source" ? SOURCE : LOCAL, { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(500);
  return { context, page };
}

async function shot(page, file, fullPage = false) {
  await page.screenshot({ path: file, fullPage });
  return fs.readFile(file);
}

function diffPng(aBuf, bBuf, maskRects) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    return {
      widthDelta: b.width - a.width,
      heightDelta: b.height - a.height,
      pct: 100,
      maskedPct: 100,
      diffPng: null,
    };
  }
  const out = new PNG({ width: a.width, height: a.height });
  for (const rect of maskRects) {
    const y0 = Math.max(0, Math.floor(rect.y)),
      y1 = Math.min(a.height, Math.ceil(rect.y + rect.h));
    const x0 = Math.max(0, Math.floor(rect.x)),
      x1 = Math.min(a.width, Math.ceil(rect.x + rect.w));
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * a.width + x) * 4;
        a.data[i] = b.data[i];
        a.data[i + 1] = b.data[i + 1];
        a.data[i + 2] = b.data[i + 2];
        a.data[i + 3] = 255;
      }
    }
  }
  const diff = pixelmatch(a.data, b.data, out.data, a.width, a.height, { threshold: 0.1 });
  return {
    pct: +((diff / (a.width * a.height)) * 100).toFixed(4),
    diffPng: PNG.sync.write(out),
    widthDelta: 0,
    heightDelta: 0,
  };
}

function flatten(state) {
  const rows = [];
  for (const key of Object.keys(SELECTORS)) {
    const val = state[key];
    if (!val) continue;
    if (Array.isArray(val)) val.forEach((item, i) => rows.push({ key: `${key}[${i}]`, item }));
    else rows.push({ key, item: val });
  }
  return rows;
}

const browser = await chromium.launch({
  headless: true,
  args: [
    "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2",
  ],
});

fs.mkdir(path.resolve(OUT), { recursive: true });
const summary = [];
const failures = [];

for (const width of WIDTHS) {
  if (onlyWidth && width !== onlyWidth) continue;
  const source = await openSide(browser, "source", width);
  const sourceState = await source.page.evaluate(snapshot, {
    side: "source",
    selectors: SELECTORS,
  });
  const sourceFile = path.resolve(OUT, `${width}-source.png`);
  const sourceBuf = await shot(source.page, sourceFile, true);

  if (sourceOnly) {
    await source.context.close();
    if (!quiet) console.log(width, "source captured");
    continue;
  }

  const local = await openSide(browser, "local", width);
  const localState = await local.page.evaluate(snapshot, { side: "local", selectors: SELECTORS });
  const localFile = path.resolve(OUT, `${width}-local.png`);
  const localBuf = await shot(local.page, localFile, true);

  // Brand-only regions: the Kaplun lockup is wider than the Tano mark, and the
  // brand word sits inside the single-line h1. Descenders reach past the line box.
  const masks = [
    { x: sourceState.mark?.rect.x ?? 0, y: sourceState.mark?.rect.y ?? 0, w: 280, h: 44 },
    {
      x: sourceState.title?.rect.x ?? 0,
      y: sourceState.title?.rect.y ?? 0,
      w: sourceState.title?.rect.w ?? 0,
      h: (sourceState.title?.rect.h ?? 0) + 8,
    },
  ];
  const d = diffPng(sourceBuf, localBuf, masks);
  if (d.diffPng) await fs.writeFile(path.resolve(OUT, `${width}-diff.png`), d.diffPng);

  const geometry = [];
  const sourceRows = flatten(sourceState);
  const localRows = flatten(localState);
  for (let i = 0; i < Math.max(sourceRows.length, localRows.length); i++) {
    const s = sourceRows[i];
    const l = localRows[i];
    if (!s || !l) {
      geometry.push({ key: s?.key ?? l?.key, missing: true });
      continue;
    }
    const delta = {
      x: +(l.item.rect.x - s.item.rect.x).toFixed(2),
      y: +(l.item.rect.y - s.item.rect.y).toFixed(2),
      w: +(l.item.rect.w - s.item.rect.w).toFixed(2),
      h: +(l.item.rect.h - s.item.rect.h).toFixed(2),
    };
    const styleDelta = {};
    for (const prop of ["color", "bg", "radius", "pad", "size", "weight", "lh", "ls"]) {
      if (s.item[prop] !== l.item[prop]) styleDelta[prop] = [s.item[prop], l.item[prop]];
    }
    const allowed = s.key === "mark" ? ["w"] : [];
    const drifted = Object.entries(delta).filter(
      ([prop, value]) => Math.abs(value) > 2 && !allowed.includes(prop),
    );
    if (drifted.length) {
      geometry.push({
        key: s.key,
        delta,
        source: s.item.rect,
        local: l.item.rect,
        styleDelta,
        allowed,
      });
    }
  }

  // Hover states (desktop widths only).
  let hover = null;
  if (width !== 390) {
    const hoverSide = async (side) => {
      const page = side.page;
      const card = page.locator(side.kind === "source" ? "main a" : ".pnt-card").first();
      await card.hover();
      await sleep(500);
      const state = await page.evaluate(() => {
        const card = document.querySelector("main a, .pnt-card");
        const arrow = card.querySelector(":scope > div:last-child > span:last-child, .pnt-arrow");
        const c = getComputedStyle(card);
        const a = getComputedStyle(arrow);
        return {
          transform: c.transform,
          translate: c.translate,
          shadow: c.boxShadow,
          arrow: a.transform,
          arrowTranslate: a.translate,
        };
      });
      const file = path.resolve(OUT, `${width}-hover-${side.kind}.png`);
      const buf = await shot(page, file);
      return { state, buf, file };
    };
    const s = await hoverSide({ ...source, kind: "source" });
    const l = await hoverSide({ ...local, kind: "local" });
    const hd = diffPng(s.buf, l.buf, masks);
    if (hd.diffPng) await fs.writeFile(path.resolve(OUT, `${width}-hover-diff.png`), hd.diffPng);
    hover = { source: s.state, local: l.state, diff: { pct: hd.pct } };
    const lift = (v) => {
      if (!v || v === "none") return 0;
      const matrix = v.match(/matrix\(([^)]+)\)/);
      if (matrix) return Number(matrix[1].split(",")[5]);
      const translate = v.match(/-?\d+(\.\d+)?px/g);
      return translate ? Number(translate[translate.length - 1].replace("px", "")) : 0;
    };
    if (
      Math.abs(lift(l.state.transform) + 2) > 0.2 &&
      Math.abs(lift(l.state.translate) + 2) > 0.2
    ) {
      failures.push(
        `${width}: card hover lift is not -2px (${l.state.transform} / ${l.state.translate})`,
      );
    }
    if (
      !l.state.shadow.includes("rgb(70, 183, 209)") ||
      !l.state.shadow.includes("rgb(204, 106, 221)")
    ) {
      failures.push(`${width}: hover glow missing (${l.state.shadow})`);
    }
  }

  // Keyboard focus and destinations.
  const focusOf = async (side) => {
    const page = side.page;
    await page.evaluate(
      () => document.activeElement instanceof HTMLElement && document.activeElement.blur(),
    );
    await page.keyboard.press("Tab");
    await sleep(120);
    return page.evaluate(() => {
      const el = document.activeElement;
      const c = getComputedStyle(el);
      return {
        tag: el.tagName,
        text: (el.textContent || "").trim().slice(0, 40),
        outline: c.outline,
        offset: c.outlineOffset,
      };
    });
  };
  const sourceFocus = await focusOf(source);
  const localFocus = await focusOf(local);
  const localHrefs = await local.page.evaluate(() =>
    [...document.querySelectorAll(".pnt-card")].map((a) => a.getAttribute("href")),
  );
  // Current repo convention for the Kaplun partner app (footer, header, for-creators).
  const expectedHrefs = [
    "https://partners.kaplun.tech/partner/login",
    "https://partners.kaplun.tech/merchant/login",
  ];
  if (localFocus.outline !== sourceFocus.outline || localFocus.offset !== sourceFocus.offset) {
    failures.push(
      `${width}: focus outline ${localFocus.outline} / ${localFocus.offset} != ${sourceFocus.outline} / ${sourceFocus.offset}`,
    );
  }
  if (JSON.stringify(localHrefs) !== JSON.stringify(expectedHrefs)) {
    failures.push(`${width}: card hrefs ${JSON.stringify(localHrefs)}`);
  }

  if (d.pct > 0.5) failures.push(`${width}: masked pixel diff ${d.pct}% > 0.5%`);
  if (d.widthDelta || d.heightDelta)
    failures.push(`${width}: canvas delta ${d.widthDelta}x${d.heightDelta}`);
  for (const g of geometry) {
    if (g.missing) failures.push(`${width}: missing ${g.key}`);
    else failures.push(`${width}: ${g.key} Δ ${JSON.stringify(g.delta)}`);
  }

  summary.push({
    width,
    diff: { pct: d.pct, widthDelta: d.widthDelta, heightDelta: d.heightDelta },
    hover,
    geometry,
  });

  await source.context.close();
  await local.context.close();
  if (!quiet)
    console.log(
      width,
      `${d.pct}%`,
      geometry.length ? `${geometry.length} geometry deltas` : "geometry OK",
    );
}

await browser.close();
await fs.writeFile(
  path.resolve(OUT, "summary.json"),
  JSON.stringify({ source: SOURCE, local: LOCAL, summary, failures }, null, 2),
);
if (failures.length) {
  console.error("FAIL\n" + failures.slice(0, 40).join("\n"));
  process.exit(1);
}
console.log("Partners comparison OK");
