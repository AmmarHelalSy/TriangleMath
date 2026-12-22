const KOBO_CSV_URL =
  "https://kf.kobotoolbox.org/api/v2/assets/azBfuZjsc6h8ohA9VgnxsE/export-settings/esyb5CdRevsC3cmhhxAwC6q/data.csv";

function corsHeaders(origin, allowedOrigin) {
  return {
    "Access-Control-Allow-Origin": origin === allowedOrigin ? origin : "null",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Accept, Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function response(body, status, origin, allowedOrigin, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      ...corsHeaders(origin, allowedOrigin),
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN;

    if (!allowedOrigin) {
      return new Response("Worker is not configured.", { status: 500 });
    }

    // Only the configured GitHub Pages origin is allowed to use this endpoint
    // from a browser. This is CORS protection, not authentication.
    if (origin !== allowedOrigin) {
      return response("Origin not allowed.", 403, origin, allowedOrigin);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin, allowedOrigin)
      });
    }

    if (request.method !== "GET") {
      return response("Method not allowed.", 405, origin, allowedOrigin, {
        "Allow": "GET, OPTIONS"
      });
    }

    try {
      const headers = {
        "Accept": "text/csv"
      };

      // Store this as a Cloudflare Worker secret if the Kobo asset is private.
      // Never put the Kobo token in GitHub Pages JavaScript.
      if (env.KOBO_TOKEN) {
        headers.Authorization = `Token ${env.KOBO_TOKEN}`;
      }

      const upstream = await fetch(KOBO_CSV_URL, {
        method: "GET",
        headers,
        redirect: "follow"
      });

      if (!upstream.ok) {
        // Do not forward upstream error bodies; they may contain implementation details.
        return response(
          `KoboToolbox returned HTTP ${upstream.status}.`,
          502,
          origin,
          allowedOrigin
        );
      }

      const contentType = upstream.headers.get("Content-Type") || "";
      if (!contentType.toLowerCase().includes("csv") &&
          !contentType.toLowerCase().includes("text/plain") &&
          !contentType.toLowerCase().includes("octet-stream")) {
        return response(
          "KoboToolbox did not return a CSV response. Check the export URL and permissions.",
          502,
          origin,
          allowedOrigin
        );
      }

      return new Response(upstream.body, {
        status: 200,
        headers: {
          ...corsHeaders(origin, allowedOrigin),
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }
      });
    } catch {
      return response("Could not reach KoboToolbox.", 502, origin, allowedOrigin);
    }
  }
};
