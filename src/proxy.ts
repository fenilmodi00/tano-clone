import { NextResponse, type NextRequest } from "next/server";

import { ROUTES } from "@/content/routes";
import { prefersMarkdown } from "@/lib/accept";

/**
 * Markdown for Agents: a request that explicitly prefers `text/markdown` is
 * rewritten to the conversion route. Everything else, including `* /*`, keeps
 * the HTML page. Only manifest routes are rewritten; the handler re-checks the
 * path before fetching.
 */

const PAGE_PATHS = new Set<string>(ROUTES.map((route) => route.path));

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  if (!prefersMarkdown(request.headers.get("accept"))) return NextResponse.next();

  const { pathname } = request.nextUrl;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (!PAGE_PATHS.has(path)) return NextResponse.next();

  // Path segments, not a query parameter: a rewritten handler still sees the
  // original request's search string.
  return NextResponse.rewrite(new URL(`/api/markdown${path === "/" ? "" : path}`, request.url));
}

export const config = {
  // Assets never opt into Markdown; skip them before the header check.
  matcher: ["/((?!_next/|api/|sites/|brand/|brand-mark/).*)"],
};
