#!/usr/bin/env node
/**
 * Submit every URL in the production sitemap to IndexNow (Bing, Yandex,
 * Seznam, Naver). Dependency-free: Node 24 + global fetch.
 *
 *   npm run seo:indexnow -- --dry-run   # print the payload, never post
 *   npm run seo:indexnow                # post to api.indexnow.org
 *
 * IndexNow requires the key to be served as text from the site root, i.e.
 * public/<key>.txt must contain exactly the key and deploy with the site.
 * This script verifies that file before it posts.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const DEFAULT_BASE = "https://kaplun.tech";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

const USAGE = `Usage: node scripts/indexnow.mjs [options]

  --base <url>   Site origin (default: ${DEFAULT_BASE})
  --key <key>    IndexNow key (default: INDEXNOW_KEY)
  --dry-run      Print the payload and exit without posting
  --help         Show this message

The key file must exist at public/<key>.txt and contain exactly the key.`;

class CliError extends Error {}

function fail(message) {
  throw new CliError(message);
}

function parseArgs(argv) {
  const options = { base: DEFAULT_BASE, key: undefined, dryRun: false, help: false };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }

    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    const separator = arg.indexOf("=");
    const name = separator === -1 ? arg : arg.slice(0, separator);
    const inlineValue = separator === -1 ? undefined : arg.slice(separator + 1);

    if (name !== "--base" && name !== "--key") {
      fail(`Unknown argument: ${arg}\n\n${USAGE}`);
    }

    const value = inlineValue ?? argv[++index];

    if (!value) {
      fail(`Missing value for ${name}.\n\n${USAGE}`);
    }

    options[name.slice(2)] = value;
  }

  return options;
}

function resolveKeyFile(key) {
  return path.join(repoRoot, "public", `${key}.txt`);
}

async function readSitemapUrls(base) {
  const sitemapUrl = `${base}/sitemap.xml`;
  const response = await fetch(sitemapUrl, {
    headers: { accept: "application/xml, text/xml" },
  });

  if (!response.ok) {
    fail(`Could not read ${sitemapUrl}: HTTP ${response.status} ${response.statusText}`);
  }

  const xml = await response.text();
  const urlList = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) =>
    match[1].trim().replace(/&amp;/g, "&"),
  );

  if (urlList.length === 0) {
    fail(`No <loc> URLs found in ${sitemapUrl}. Is the sitemap empty or malformed?`);
  }

  return urlList;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log(USAGE);
    return;
  }

  let base;

  try {
    base = new URL(options.base).origin;
  } catch {
    fail(`Invalid --base URL: ${options.base}`);
  }

  const key = (options.key ?? process.env.INDEXNOW_KEY ?? "").trim();

  if (!key) {
    fail("Missing IndexNow key: pass --key <key> or set INDEXNOW_KEY.");
  }

  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    fail("Invalid IndexNow key: use 8-128 letters, digits or dashes.");
  }

  const keyFile = resolveKeyFile(key);

  if (!existsSync(keyFile)) {
    fail(
      `IndexNow key file is missing: public/${key}.txt\n` +
        `Create ${keyFile} containing exactly the key, deploy it, then confirm ` +
        `${base}/${key}.txt returns it and rerun.`,
    );
  }

  const keyFileValue = readFileSync(keyFile, "utf8").trim();

  if (keyFileValue !== key) {
    fail(
      `IndexNow key file public/${key}.txt does not contain the key.\n` +
        `Its content must be exactly: ${key}`,
    );
  }

  const urlList = await readSitemapUrls(base);

  const payload = {
    host: new URL(base).host,
    key,
    keyLocation: `${base}/${key}.txt`,
    urlList,
  };

  if (options.dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = (await response.text()).trim();
    fail(
      `IndexNow rejected the submission: HTTP ${response.status} ${response.statusText}` +
        (body ? `\n${body.slice(0, 500)}` : ""),
    );
  }

  console.log(`Submitted ${urlList.length} URLs to IndexNow (HTTP ${response.status}).`);
}

try {
  await main();
} catch (error) {
  if (error instanceof CliError) {
    console.error(error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
