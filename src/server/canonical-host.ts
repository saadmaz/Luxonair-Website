const BARE_HOST = "luxeonair.co.uk";

/**
 * Every page names www.luxeonair.co.uk as its canonical address, so page requests on the bare domain are
 * sent there. Otherwise Google crawls the whole site twice and reports each bare-domain page as a duplicate.
 * Returns null when the request is already in the right place.
 */
export function redirectToWww(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  // The app runs behind a proxy, so the visitor's host may only be in the forwarded header.
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const host = (forwarded || request.headers.get("host") || "").toLowerCase().replace(/:\d+$/, "");
  if (host !== BARE_HOST) return null;

  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return null;
  return new Response(null, {
    status: 301,
    headers: {
      location: `https://www.${BARE_HOST}${url.pathname}${url.search}`,
      // The host's page cache keys on the path alone, so a stored redirect could be served on www and loop.
      "cache-control": "private, no-store",
    },
  });
}
