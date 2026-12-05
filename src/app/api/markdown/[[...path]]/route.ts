import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "@/content/routes";
import { renderMarkdownPage, type MarkdownPage } from "@/lib/markdown";

/**
 * Markdown representation for `Accept: text/markdown`.
 *
 * The Proxy rewrites a page request here. The page is rendered by the normal
 * static route; this handler fetches that HTML from the same origin, converts
 * `<main>` and caches the result in memory. Fetching through the public origin
 * keeps the handler independent of the deployment's filesystem layout.
 */

const PAGE_PATHS = new Set<string>(ROUTES.map((route) => route.path));

/** One short-lived entry per rendered page; 52 routes fit easily. */
const CACHE = new Map<string, MarkdownPage>();
const MAX_CACHE_ENTRIES = 64;

function normalizePath(path: string): string | null {
  if (!path.startsWith("/")) return null;
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return PAGE_PATHS.has(normalized) ? normalized : null;
}

function errorResponse(message: string, status: number) {
  return new NextResponse(`${message}\n`, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

type MarkdownParams = { params: Promise<{ path?: string[] }> };

export async function GET(request: NextRequest, { params }: MarkdownParams) {
  const { path: segments } = await params;
  const path = normalizePath(segments?.length ? `/${segments.join("/")}` : "/");
  if (!path) return errorResponse("Not found", 404);

  let page = CACHE.get(path);
  if (!page) {
    let html: string;
    try {
      const response = await fetch(new URL(path, request.nextUrl.origin), {
        headers: { Accept: "text/html" },
        cache: "no-store",
      });
      if (!response.ok) {
        return errorResponse(`Page returned ${response.status}`, 502);
      }
      html = await response.text();
    } catch {
      return errorResponse("Page could not be rendered", 502);
    }

    page = renderMarkdownPage(html);
    if (CACHE.size >= MAX_CACHE_ENTRIES) {
      const oldest = CACHE.keys().next().value;
      if (oldest !== undefined) CACHE.delete(oldest);
    }
    CACHE.set(path, page);
  }

  return new NextResponse(page.markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "x-markdown-tokens": String(page.tokens),
    },
  });
}

/** HEAD gets the same headers as GET and no body. */
export function HEAD(request: NextRequest, context: MarkdownParams) {
  return GET(request, context);
}
