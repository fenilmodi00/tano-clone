const MARKETING_ORIGIN = "https://kaplun.tech";

export default {
  fetch(request) {
    const url = new URL(request.url);
    return new Response(null, {
      status: 308,
      headers: {
        Location: `${MARKETING_ORIGIN}${url.pathname}${url.search}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  },
};
