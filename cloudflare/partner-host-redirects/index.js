const MARKETING_ORIGIN = "https://kaplun.tech";
const DISALLOW_ALL = "User-agent: *\nDisallow: /\n";

const worker = {
  fetch(request) {
    const url = new URL(request.url);
    // The partner host is an app surface, not a second marketing site. A
    // host-scoped robots.txt keeps the login, dashboard and the 308'd
    // marketing paths out of the crawl queue; redirecting it to the apex
    // robots.txt (which allows everything) applied the wrong policy.
    if (url.pathname === "/robots.txt") {
      return new Response(DISALLOW_ALL, {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=3600",
        },
      });
    }
    return new Response(null, {
      status: 308,
      headers: {
        Location: `${MARKETING_ORIGIN}${url.pathname}${url.search}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  },
};

export default worker;
