/**
 * Accept-header negotiation for Markdown for Agents.
 *
 * Kept free of any converter import so the Proxy bundle stays small.
 * https://contentsignals.org and https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
 * define the convention: `Accept: text/markdown` opts into a Markdown
 * representation; every other request, including a bare wildcard, keeps HTML.
 */

type AcceptRange = { type: string; quality: number };

function parseAccept(header: string): AcceptRange[] {
  const ranges: AcceptRange[] = [];
  for (const part of header.split(",")) {
    const [rawType, ...rawParams] = part.trim().split(";");
    const type = rawType.trim().toLowerCase();
    if (!type) continue;

    let quality = 1;
    for (const rawParam of rawParams) {
      const [rawName, rawValue] = rawParam.trim().split("=");
      if (rawName?.trim().toLowerCase() !== "q") continue;
      const parsed = Number.parseFloat(rawValue ?? "");
      quality = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 1;
    }
    ranges.push({ type, quality });
  }
  return ranges;
}

/**
 * True only when the client explicitly lists `text/markdown` and does not
 * rank `text/html` above it. A bare wildcard is not an opt-in: browsers and
 * curl send it by default and must keep receiving HTML.
 */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;

  let markdown: number | undefined;
  let html: number | undefined;
  for (const { type, quality } of parseAccept(accept)) {
    if (type === "text/markdown") {
      markdown = Math.max(markdown ?? 0, quality);
    } else if (type === "text/html" || type === "application/xhtml+xml") {
      html = Math.max(html ?? 0, quality);
    }
  }

  return markdown !== undefined && markdown > 0 && (html === undefined || markdown >= html);
}
