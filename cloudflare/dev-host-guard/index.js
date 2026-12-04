/**
 * Edge guard for the local preview tunnel hosts.
 *
 * `dev.kaplun.tech` and the `p<port>` hostnames serve the developer machine
 * through a Cloudflare Tunnel. They are public inside the `kaplun.tech` Domain
 * property, so Search Console reports them together with the marketing site:
 * when the tunnel is offline Cloudflare answers 502 and every URL Google knows
 * there becomes "Server error (5xx)".
 *
 * Crawlers get a permanent `410`; everyone else is proxied to the tunnel.
 * robots.txt is answered here, not by the origin, so it stays available while
 * the local service is down and keeps new URLs out of the crawl queue.
 */
const DISALLOW_ALL = "User-agent: *\nDisallow: /\n";

/** Search, social and preview crawlers. A browser UA never matches. */
const CRAWLER = /(?:bot|crawler|spider|slurp|google-inspectiontool)/i;

function text(body, status) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

const worker = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/robots.txt") {
      return text(DISALLOW_ALL, 200);
    }

    const userAgent = request.headers.get("user-agent") ?? "";
    if (CRAWLER.test(userAgent)) {
      return text("Not a public host.\n", 410);
    }

    return fetch(request);
  },
};

export default worker;
