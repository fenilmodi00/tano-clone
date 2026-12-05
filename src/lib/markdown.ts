/**
 * HTML-to-Markdown conversion for `Accept: text/markdown`.
 *
 * The app renders 52 static pages, 21 of which carry captured bodies that the
 * content JSON does not describe, so the Markdown representation is derived
 * from the rendered HTML rather than re-templated from JSON. Only `<main>` is
 * converted; the global header, footer, nav, scripts and JSON-LD stay out of
 * an agent's context window.
 */

import { NodeHtmlMarkdown } from "node-html-markdown";
import { HTMLElement, parse } from "node-html-parser";

/** Reused so the converter's translator table is built once per server. */
const converter = new NodeHtmlMarkdown();

/** Chrome around the page body, plus markup that never reads as prose. */
const NOISE_SELECTOR = "script, style, noscript, template, svg, iframe, form, header, footer, nav";

/** Rough English tokenisation: one token per ~4 characters. */
const CHARS_PER_TOKEN = 4;

export type MarkdownPage = { markdown: string; tokens: number };

function metaContent(root: HTMLElement, selector: string): string | undefined {
  const value = root.querySelector(selector)?.getAttribute("content")?.trim();
  return value ? value : undefined;
}

function frontmatter(root: HTMLElement): string {
  const title =
    root.querySelector("title")?.text.trim() ||
    metaContent(root, 'meta[name="title"]') ||
    metaContent(root, 'meta[property="og:title"]');
  const description =
    metaContent(root, 'meta[name="description"]') ??
    metaContent(root, 'meta[property="og:description"]');
  const image =
    metaContent(root, 'meta[property="og:image"]') ??
    metaContent(root, 'meta[name="twitter:image"]');

  const fields = [
    title ? `title: ${JSON.stringify(title)}` : "",
    description ? `description: ${JSON.stringify(description)}` : "",
    image ? `image: ${JSON.stringify(image)}` : "",
  ].filter(Boolean);
  return fields.length ? ["---", ...fields, "---"].join("\n") : "";
}

export function renderMarkdownPage(html: string): MarkdownPage {
  const root = parse(html);
  const content =
    root.querySelector("main#main") ?? root.querySelector("main") ?? root.querySelector("body");

  if (content) content.querySelectorAll(NOISE_SELECTOR).forEach((element) => element.remove());

  const body = content ? converter.translate(content.innerHTML) : "";
  const header = frontmatter(root);
  const markdown = `${[header, body.trim()].filter(Boolean).join("\n\n")}\n`;

  return {
    markdown,
    tokens: Math.ceil(markdown.length / CHARS_PER_TOKEN),
  };
}
