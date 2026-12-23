# KoboToolbox Cloudflare Worker proxy

This project contains a Cloudflare Worker that fetches KoboToolbox exports server-side. The browser does not request KoboToolbox directly.

## Worker routes

- `/` returns the existing martyr-directory CSV to `martyrApp.html`.
- `/statistics/north-west` returns aggregate statistics for the north-west sector. It does not return names, IDs, phone numbers, addresses, notes, or raw CSV rows.
- `/statistics/east` returns aggregate statistics for the east sector. It does not return names, IDs, phone numbers, addresses, notes, or raw CSV rows.
- `/staff/north-west` and `/staff/east` serve their sector record directories after staff sign-in.
- `/staff/api/{sector}/records` returns that sector's CSV columns and records only to an authenticated, allowlisted staff account.
- `/staff/api/{sector}/corrections/preview` prepares a read-only before/after preview for one detected shifted record.
- `/staff/api/{sector}/corrections/apply` writes one explicitly approved correction to that sector's Kobo asset, then verifies the saved values.
- `/auth/login`, `/auth/callback`, and `/auth/logout` provide Google sign-in and session management.

The export routes are explicitly allowlisted in `index.js`; the Worker is not an arbitrary URL proxy.
The east staff directory reads the Kobo export setting `es34wdGdQziZ2h9ruzxhqYN` from asset `aANBvz2WzdcwivjTaMXnW6`. East records and corrections use that asset only; its export is not exposed as a public Worker route.
The staff page is served by this Worker, not GitHub Pages, so the page and its authenticated data endpoint share the same origin. Staff records are never added to the public service-worker cache.
Statistics detect the known legacy missing alternate-birthdate cell when the alternate-date field contains a phone number and the following phone/residence cells are blank or match the expected residence/house-number pattern, then insert one blank cell before the phone for aggregation. The staff directory uses the same detection to flag candidates but leaves their source rows unaligned so staff can see the original values and decide whether to correct them. Detection accepts Arabic-Indic and Persian numerals. Other row-shift patterns are left unchanged.

The legacy export alignment above changes only the displayed/exported rows; it does not modify Kobo. The protected staff page shows candidate rows from the original, unaligned export in a separate review section, so staff can inspect the values as Kobo exported them. Its correction preview then reads the raw submission and form schema, requires the phone/residence/house-number pattern to match, and shows every form field before and after the proposed shift. It refuses to prepare a correction when fields repeat, the form order cannot be verified, or a non-empty final field could be lost. Staff must review the full before/after list and explicitly confirm each record. The Worker rechecks the record against the preview before writing and verifies the result afterward. Corrections are never applied in bulk.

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

Open `TriangleMath/martyrApp.html` and replace:

```js
const DATA_URL = "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/";
```

with the actual Worker URL. Commit and push the change to GitHub Pages.

The Worker is configured for the origin `https://ammarhelalsy.github.io`. CORS origins do not include the repository path. If your actual GitHub Pages origin is different, update `ALLOWED_ORIGIN` in `cloudflare-worker/wrangler.toml` and redeploy.

## 3. KoboToolbox authentication

The Worker currently needs access to both configured exports. If KoboToolbox returns HTTP 404 or 401, add an API token as a Worker secret:

```bash
cd cloudflare-worker
wrangler secret put KOBO_TOKEN
```

Paste the KoboToolbox API token when prompted. The token stays on Cloudflare and is never sent to the browser or committed to GitHub.

The same secret is used for both exports and the protected correction workflow. It must have permission to read and edit submissions in each Kobo asset for that sector's write-back to work. If an export is public and works without authentication, leave `KOBO_TOKEN` unset; its directory remains read-only in that case.

## 4. Configure staff sign-in

Both full sector exports are restricted to Google accounts explicitly listed in `ALLOWED_STAFF_EMAILS`. Until all settings are present and valid, the staff pages and data endpoints fail closed.

1. In Google Cloud Console, create an OAuth client ID for a **Web application**. Add this exact authorized redirect URI:
   `https://triangle-math-kobo-proxy.helal-deutschland-1c1.workers.dev/auth/callback`
2. From this folder, add the OAuth client ID and secret, a random session secret (at least 32 bytes), and the comma-separated staff email allowlist as Worker secrets:
   ```bash
   wrangler secret put GOOGLE_CLIENT_ID
   wrangler secret put GOOGLE_CLIENT_SECRET
   wrangler secret put SESSION_SECRET
   wrangler secret put ALLOWED_STAFF_EMAILS
   ```
   Wrangler prompts for each value. Generate a session secret locally, for example with Node.js:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
   Never paste these values into chat or commit them. The allowlist must contain only staff accounts that are authorized to see the records.
3. If Kobo requires authentication, configure `KOBO_TOKEN` as described above.
4. Deploy the Worker:
   ```bash
   wrangler deploy
   ```
5. Add the same redirect URI to the Google OAuth client if the Worker hostname changes. Update `GOOGLE_REDIRECT_URI` in `wrangler.toml` to match.

The staff directory uses a short-lived, signed, HttpOnly session cookie, validates Google email verification, and checks the allowlist on every request. Responses containing records are marked `no-store`; the public GitHub Pages site only links to the protected Worker page.

**CORS is not access control.** The existing martyr CSV route remains public to anyone who knows its Worker URL; its CORS setting is not an authorization barrier. The statistics route only exposes aggregate totals and categorical counts.

## 5. Verify

- Open the GitHub Pages `martyrApp.html` page and the north-west sector statistics page.
- Open both `/staff/north-west` and `/staff/east`; verify that an allowlisted Google account can sign in and view the matching sector records, while a non-allowlisted account cannot.
- For any candidate correction, inspect every before/after value. Only use the save checkbox after confirming the proposed values are correct; verify the result in Kobo.
- Check that the martyr directory search/place filters work and the staff directory search/pagination work.
- Use the Reload data button to verify a fresh request.
- If the Worker reports HTTP 502, check that the Kobo export URL is valid and, for a private asset, that `KOBO_TOKEN` is correct.
- If the browser reports a CORS error, verify `ALLOWED_ORIGIN` exactly matches the deployed website origin (scheme + hostname + optional port; no path).

The existing CSV parsing, Arabic column mapping, sorting, search, place filter, table rendering, and service-worker behavior have been preserved.
