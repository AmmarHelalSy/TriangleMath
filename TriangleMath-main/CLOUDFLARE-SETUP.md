# KoboToolbox Cloudflare Worker proxy

This project contains a Cloudflare Worker that fetches KoboToolbox exports server-side. The browser no longer requests KoboToolbox directly.

The Worker keeps the existing `/` CSV endpoint for `martyrApp.html` and provides `/statistics/north-west` for aggregate north-west sector statistics. The statistics endpoint returns counts only, never raw survey records or personal fields.

## 1. Deploy the Worker

1. Install Node.js and Wrangler, then log in to Cloudflare:
   ```bash
   npm install -g wrangler
   wrangler login
   ```
2. From this folder, deploy:
   ```bash
   cd cloudflare-worker
   wrangler deploy
   ```
3. Copy the Worker URL shown by Wrangler, for example:
   `https://triangle-math-kobo-proxy.<your-subdomain>.workers.dev/`

## 2. Configure the GitHub Pages app

`TriangleMath/martyrApp.html` uses the Worker root URL. The north-west sector page uses the `/statistics/north-west` route on the same Worker.

```js
const DATA_URL = "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/";
```

with the actual Worker URL. Commit and push the change to GitHub Pages.

The Worker is configured for the origin `https://ammarhelalsy.github.io`. CORS origins do not include the repository path. If your actual GitHub Pages origin is different, update `ALLOWED_ORIGIN` in `cloudflare-worker/wrangler.toml` and redeploy.

## 3. KoboToolbox authentication

If either Kobo export returns HTTP 404 or 401, add a token as a Worker secret:

```bash
cd cloudflare-worker
wrangler secret put KOBO_TOKEN
```

Paste the KoboToolbox API token when prompted. The token stays on Cloudflare and is never sent to the browser or committed to GitHub.

The same token is used for both exports. If both exports are public and work without authentication, you can leave `KOBO_TOKEN` unset.

## 4. Important privacy setting — choose before publishing

**CORS is not access control.** A person can call a public Worker outside a browser or spoof an `Origin` header. If this CSV contains personal or otherwise non-public information, protect the Worker with **Cloudflare Access** (create a self-hosted application for the Worker hostname and allow only the intended users) before sharing or relying on it. The Worker code does not itself authenticate end users.

If the directory is intentionally public, you can leave the Worker publicly reachable, understanding that anyone who knows the Worker URL can retrieve the CSV. Do not treat the CORS allowlist as a privacy barrier.

## 5. Verify

- Open the GitHub Pages `martyrApp.html` page.
- Check that the directory loads and the search/place filters work.
- Use the Reload data button to verify a fresh request.
- If the Worker reports HTTP 502, check that the Kobo export URL is valid and, for a private asset, that `KOBO_TOKEN` is correct.
- If the browser reports a CORS error, verify `ALLOWED_ORIGIN` exactly matches the deployed website origin (scheme + hostname + optional port; no path).

The existing CSV parsing, Arabic column mapping, sorting, search, place filter, table rendering, and service-worker behavior have been preserved.
