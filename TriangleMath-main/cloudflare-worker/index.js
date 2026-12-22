const EXPORTS = {
  "/": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/azBfuZjsc6h8ohA9VgnxsE/export-settings/esyb5CdRevsC3cmhhxAwC6q/data.csv",
    format: "csv"
  },
  "/statistics/north-west": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv",
    format: "statistics"
  }
};

const STAFF_PAGE_PATH = "/staff/north-west";
const STAFF_RECORDS_PATH = "/staff/api/north-west/records";
const GOOGLE_CALLBACK_PATH = "/auth/callback";
const STAFF_SESSION_COOKIE = "triangle_math_staff_session";
const OAUTH_STATE_COOKIE = "triangle_math_oauth_state";
const STAFF_SESSION_TTL = 8 * 60 * 60;
const OAUTH_STATE_TTL = 10 * 60;
const encoder = new TextEncoder();

const BREAKDOWNS = [
  {
    key: "residenceStatus",
    title: "وضع الإقامة",
    columns: ["__010", "وضع الإقامة"],
    choices: {
      "_": "وافد حديثاً",
      "__1": "مقيم"
    }
  },
  {
    key: "sector",
    title: "القطاع",
    columns: ["__013", "القطاع"],
    choices: {
      "_": "قطاع الغاصبية",
      "__1": "شرقي الطريق العام",
      "__2": "القطاع الغربي الجنوبي",
      "__3": "القطاع الغربي الأوسط",
      "__4": "القطاع الغربي الشمالي",
      "__5": "الخالدية",
      "__6": "هبوب الريح"
    }
  },
  {
    key: "homeStatus",
    title: "وضع المنزل",
    columns: ["__014", "وضع المنزل"],
    choices: {
      "_": "هدم كلي",
      "__1": "هدم جزئي",
      "__2": "سليم"
    }
  },
  {
    key: "demolitionRatio",
    title: "نسبة الهدم",
    columns: ["__015", "نسبة الهدم"],
    choices: {
      "0": "0%",
      "20": "20%",
      "50": "50%",
      "80": "80%",
      "100": "100%",
      "0%": "0%",
      "20%": "20%",
      "50%": "50%",
      "80%": "80%",
      "100%": "100%"
    }
  },
  {
    key: "gender",
    title: "الجنس بحسب السجلات",
    columns: ["__016", "الجنس"],
    choices: {
      "_": "ذكر",
      "__1": "أنثى"
    }
  },
  {
    key: "maritalStatus",
    title: "الحالة الاجتماعية بحسب السجلات",
    columns: ["__017", "الحالة الاجتماعية"],
    choices: {
      "_": "أعزب/عزباء",
      "__1": "متزوج/متزوجة",
      "__2": "أرمل/أرملة",
      "__3": "مطلق/مطلقة"
    }
  },
  {
    key: "sewerage",
    title: "الاستفادة من الصرف الصحي",
    columns: ["__018", "هل يستفيد البيت من الصرف الصحي للقرية"],
    choices: {
      "_": "نعم",
      "__1": "لا"
    }
  },
  {
    key: "electricity",
    title: "الاستفادة من الكهرباء",
    columns: ["__019", "هل يستفيد البيت من الكهرباء"],
    choices: {
      "_": "نعم",
      "__1": "لا"
    }
  },
  {
    key: "drinkingWater",
    title: "الاستفادة من مياه الشرب",
    columns: ["__020", "هل يستفيد البيت من مياه الشرب"],
    choices: {
      "_": "نعم",
      "__1": "لا"
    }
  },
  {
    key: "homeOwnership",
    title: "ملكية المنزل",
    columns: ["__023", "البيت"],
    choices: {
      "__": "بيت ملك",
      "___1": "بيت إيجار"
    }
  },
  {
    key: "pensionStatus",
    title: "حالة التقاعد",
    columns: ["__025", "حاله التقاعد", "حالة التقاعد"],
    choices: {
      "____": "متقاعد تأمينات اجتماعية",
      "_____1": "متقاعد تأمين ومعاش",
      "__": "غير ذلك"
    }
  }
];

function normalizeValue(value) {
  return value.normalize("NFKC").replace(/\s+/g, " ").trim();
}

function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, "");
  const firstLine = source.split(/\r?\n/, 1)[0] || "";
  const delimiter = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index++;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === delimiter) {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index++;
      row.push(field);
      if (row.some(value => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) {
    throw new Error("CSV contains an unterminated quoted field.");
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some(value => value.trim() !== "")) rows.push(row);
  }
  if (rows.length < 2) {
    throw new Error("CSV contains no data rows.");
  }

  return rows;
}

function findColumn(headers, aliases) {
  const normalizedAliases = aliases.map(normalizeValue);
  return headers.findIndex(header => {
    const normalizedHeader = normalizeValue(header);
    return normalizedAliases.some(alias =>
      normalizedHeader === alias ||
      normalizedHeader.endsWith("/" + alias) ||
      normalizedHeader.endsWith("." + alias)
    );
  });
}

function toAsciiDigits(value) {
  return value
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0));
}

function validIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toAsciiDigits((value || "").trim()));
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function looksLikePhoneNumber(value) {
  const candidate = toAsciiDigits(value.trim());
  if (!/^\+?[\d\s().-]+$/.test(candidate)) return false;
  const digits = candidate.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

function looksLikeResidenceValue(value) {
  return ["_", "__1", "مقيم", "وافد حديثاً", "وافد حديثا"]
    .includes(normalizeValue(value));
}

function looksLikeHouseNumber(value) {
  return /^(?:[A-Za-z]{1,3})?\d{1,12}$/.test(toAsciiDigits(value.trim()));
}

// Older exports may omit the alternate-birthdate cell and shift the following values left.
function normalizeLegacyBirthDateRows(rows) {
  const headers = rows[0].map(header => header.trim());
  const birthDateIndex = findColumn(headers, ["تاريخ الميلاد"]);
  const alternateBirthDateIndex = findColumn(headers, [
    "تاريخ الميلاد البديل اذا لم ينجح السابق",
    "تاريخ الميلاد البديل إذا لم ينجح السابق"
  ]);
  const phoneIndex = findColumn(headers, ["رقم الهاتف"]);
  const residenceIndex = findColumn(headers, ["وضع الإقامة", "وضع الاقامة"]);
  const houseNumberIndex = findColumn(headers, ["رقم المنزل"]);

  if (birthDateIndex < 0 ||
      alternateBirthDateIndex !== birthDateIndex + 1 ||
      phoneIndex !== alternateBirthDateIndex + 1 ||
      residenceIndex !== phoneIndex + 1 ||
      houseNumberIndex !== residenceIndex + 1) {
    return { rows, correctedRows: 0 };
  }

  let correctedRows = 0;
  const normalizedRows = [rows[0]];
  for (const row of rows.slice(1)) {
    const phoneValue = (row[phoneIndex] || "").trim();
    const residenceValue = (row[residenceIndex] || "").trim();
    const shifted = validIsoDate(row[birthDateIndex]) &&
      looksLikePhoneNumber(row[alternateBirthDateIndex] || "") &&
      (!phoneValue || looksLikeResidenceValue(phoneValue)) &&
      (!residenceValue || looksLikeHouseNumber(residenceValue));
    if (!shifted) {
      normalizedRows.push(row);
      continue;
    }

    const normalizedRow = row.slice();
    normalizedRow.splice(alternateBirthDateIndex, 0, "");
    normalizedRows.push(normalizedRow);
    correctedRows++;
  }
  return { rows: normalizedRows, correctedRows };
}

function findOptionLabel(value, choices) {
  const normalizedValue = normalizeValue(value);
  if (Object.prototype.hasOwnProperty.call(choices, normalizedValue)) {
    return choices[normalizedValue];
  }
  const matchingChoice = Object.values(choices).find(
    label => normalizeValue(label) === normalizedValue
  );
  return matchingChoice || "";
}

function parseHouseholdSize(value) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const normalized = value
    .replace(/[٠-٩]/g, digit => String(arabicDigits.indexOf(digit)))
    .replace(/[٬,]/g, "")
    .replace(/٫/g, ".")
    .trim();
  const number = Number(normalized);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error("The household-size column contains an invalid number.");
  }
  return number;
}

function summarizeStatistics(csvText) {
  const { rows } = normalizeLegacyBirthDateRows(parseCsv(csvText));
  const headers = rows[0].map(header => header.trim());
  const householdSizeIndex = findColumn(headers, ["__002", "عدد الأفراد"]);
  if (householdSizeIndex < 0) {
    throw new Error("The household-size column is missing.");
  }

  const records = rows.slice(1);
  const individuals = records.reduce((total, record) => {
    const value = (record[householdSizeIndex] || "").trim();
    return value ? total + parseHouseholdSize(value) : total;
  }, 0);

  const breakdowns = BREAKDOWNS.map(breakdown => {
    const columnIndex = findColumn(headers, breakdown.columns);
    if (columnIndex < 0) {
      throw new Error("A statistics column is missing: " + breakdown.title);
    }
    const counts = new Map();
    for (const record of records) {
      const label = findOptionLabel(record[columnIndex] || "", breakdown.choices);
      if (label) counts.set(label, (counts.get(label) || 0) + 1);
    }
    const items = Array.from(counts, ([label, count]) => ({ label, count }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, "ar"));
    return {
      key: breakdown.key,
      title: breakdown.title,
      responses: items.reduce((total, item) => total + item.count, 0),
      items
    };
  });

  return {
    households: records.length,
    individuals,
    breakdowns
  };
}

function allowedStaffEmails(env) {
  return String(env.ALLOWED_STAFF_EMAILS || "")
    .split(/[,\n;]/)
    .map(email => email.trim().toLowerCase())
    .filter(Boolean);
}

function authIsConfigured(request, env) {
  if (!env.GOOGLE_CLIENT_ID ||
      !env.GOOGLE_CLIENT_SECRET ||
      !env.SESSION_SECRET ||
      encoder.encode(env.SESSION_SECRET).length < 32 ||
      allowedStaffEmails(env).length === 0) {
    return false;
  }

  try {
    const callback = new URL(env.GOOGLE_REDIRECT_URI);
    const requestUrl = new URL(request.url);
    return callback.origin === requestUrl.origin &&
      callback.pathname === GOOGLE_CALLBACK_PATH &&
      callback.protocol === "https:" &&
      !callback.search &&
      !callback.hash;
  } catch {
    return false;
  }
}

function privateResponse(body, status, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders
    }
  });
}

function privateJson(body, status) {
  return privateResponse(JSON.stringify(body), status, {
    "Content-Type": "application/json; charset=utf-8",
    "Vary": "Cookie"
  });
}

function base64UrlEncode(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function randomBase64Url(byteLength) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return base64UrlEncode(bytes);
}

function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const prefix = name + "=";
  const cookie = cookieHeader.split(";").map(value => value.trim())
    .find(value => value.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : "";
}

function cookie(name, value, path, maxAge) {
  return `${name}=${value}; Path=${path}; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
}

function expiredCookie(name, path) {
  return `${name}=; Path=${path}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; HttpOnly; SameSite=Lax`;
}

async function importHmacKey(secret, usage) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

async function createSession(email, env) {
  const payload = base64UrlEncode(encoder.encode(JSON.stringify({
    email,
    exp: Math.floor(Date.now() / 1000) + STAFF_SESSION_TTL,
    nonce: randomBase64Url(16)
  })));
  const key = await importHmacKey(env.SESSION_SECRET, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload)
  ));
  return `${payload}.${base64UrlEncode(signature)}`;
}

async function authenticatedEmail(request, env) {
  const token = getCookie(request, STAFF_SESSION_COOKIE);
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return "";

  try {
    const key = await importHmacKey(env.SESSION_SECRET, ["verify"]);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlDecode(parts[1]),
      encoder.encode(parts[0])
    );
    if (!valid) return "";

    const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    const email = String(claims.email || "").toLowerCase();
    if (!Number.isSafeInteger(claims.exp) ||
        claims.exp <= Math.floor(Date.now() / 1000) ||
        !allowedStaffEmails(env).includes(email)) {
      return "";
    }
    return email;
  } catch {
    return "";
  }
}

function redirectResponse(location, cookies = []) {
  const headers = new Headers({
    "Location": location,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer"
  });
  cookies.forEach(value => headers.append("Set-Cookie", value));
  return new Response(null, { status: 302, headers });
}

function loginConfigurationError() {
  return privateResponse(
    "Staff sign-in is not configured. Configure the Google OAuth credentials and staff email allowlist.",
    503,
    { "Content-Type": "text/plain; charset=utf-8" }
  );
}

async function startGoogleLogin(request, env) {
  if (request.method !== "GET") {
    return privateResponse("Method not allowed.", 405, { "Allow": "GET" });
  }
  if (!authIsConfigured(request, env)) return loginConfigurationError();

  const state = randomBase64Url(32);
  const verifier = randomBase64Url(32);
  const challenge = base64UrlEncode(new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(verifier))
  ));
  const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizationUrl.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account"
  }).toString();

  return redirectResponse(authorizationUrl.toString(), [
    cookie(OAUTH_STATE_COOKIE, `${state}.${verifier}`, GOOGLE_CALLBACK_PATH, OAUTH_STATE_TTL)
  ]);
}

async function getGoogleEmail(code, verifier, env) {
  let tokenResponse;
  try {
    tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
        code_verifier: verifier
      })
    });
  } catch (error) {
    console.error("Google OAuth token exchange failed.", error);
    return { status: 502 };
  }
  if (!tokenResponse.ok) {
    console.error("Google OAuth token exchange returned HTTP", tokenResponse.status);
    return { status: 502 };
  }

  let token;
  try {
    token = await tokenResponse.json();
  } catch (error) {
    console.error("Could not parse the Google OAuth token response.", error);
    return { status: 502 };
  }
  if (!token || typeof token.access_token !== "string") {
    console.error("Google OAuth token response did not contain an access token.");
    return { status: 502 };
  }

  let profileResponse;
  try {
    profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { "Authorization": `Bearer ${token.access_token}` }
    });
  } catch (error) {
    console.error("Google profile request failed.", error);
    return { status: 502 };
  }
  if (!profileResponse.ok) {
    console.error("Google profile request returned HTTP", profileResponse.status);
    return { status: 502 };
  }

  let profile;
  try {
    profile = await profileResponse.json();
  } catch (error) {
    console.error("Could not parse the Google profile response.", error);
    return { status: 502 };
  }
  if (!profile ||
      typeof profile.email !== "string" ||
      (profile.email_verified !== true && profile.email_verified !== "true")) {
    return { status: 403 };
  }

  const email = profile.email.trim().toLowerCase();
  if (!allowedStaffEmails(env).includes(email)) return { status: 403 };
  return { email };
}

async function completeGoogleLogin(request, env, url) {
  const clearState = expiredCookie(OAUTH_STATE_COOKIE, GOOGLE_CALLBACK_PATH);
  if (request.method !== "GET") {
    return privateResponse("Method not allowed.", 405, {
      "Allow": "GET",
      "Set-Cookie": clearState
    });
  }
  if (!authIsConfigured(request, env)) {
    return privateResponse(
      "Staff sign-in is not configured.",
      503,
      {
        "Content-Type": "text/plain; charset=utf-8",
        "Set-Cookie": clearState
      }
    );
  }
  const state = url.searchParams.get("state") || "";
  const stateCookie = getCookie(request, OAUTH_STATE_COOKIE).split(".");
  if (stateCookie.length !== 2 ||
      stateCookie[0] !== state ||
      !/^[A-Za-z0-9_-]{40,50}$/.test(stateCookie[1])) {
    return privateResponse("The sign-in request expired or was invalid. Please try again.", 400, {
      "Content-Type": "text/plain; charset=utf-8",
      "Set-Cookie": clearState
    });
  }
  if (url.searchParams.has("error")) {
    return privateResponse("Google sign-in was not completed.", 401, {
      "Content-Type": "text/plain; charset=utf-8",
      "Set-Cookie": clearState
    });
  }

  const code = url.searchParams.get("code") || "";
  if (!code) {
    return privateResponse("The sign-in response did not include an authorization code.", 400, {
      "Content-Type": "text/plain; charset=utf-8",
      "Set-Cookie": clearState
    });
  }

  const result = await getGoogleEmail(code, stateCookie[1], env);
  if (!result.email) {
    const message = result.status === 403
      ? "This Google account is not authorized to view the directory."
      : "Google sign-in failed. Please try again later.";
    return privateResponse(message, result.status, {
      "Content-Type": "text/plain; charset=utf-8",
      "Set-Cookie": clearState
    });
  }

  const session = await createSession(result.email, env);
  return redirectResponse(STAFF_PAGE_PATH, [
    clearState,
    cookie(STAFF_SESSION_COOKIE, session, "/", STAFF_SESSION_TTL)
  ]);
}

async function serveStaffPage(request, env) {
  if (request.method !== "GET") {
    return privateResponse("Method not allowed.", 405, { "Allow": "GET" });
  }
  if (!authIsConfigured(request, env)) return loginConfigurationError();
  if (!await authenticatedEmail(request, env)) {
    return redirectResponse("/auth/login");
  }
  if (!env.ASSETS) {
    return privateResponse("The staff directory page is not configured.", 503);
  }

  const assetUrl = new URL("/staff-north-west.html", request.url);
  let asset;
  try {
    asset = await env.ASSETS.fetch(new Request(assetUrl));
  } catch (error) {
    console.error("Could not fetch the staff directory asset.", error);
    return privateResponse("The staff directory page is unavailable.", 500);
  }
  if (!asset.ok) {
    console.error("Could not load the staff directory asset. HTTP", asset.status);
    return privateResponse("The staff directory page is unavailable.", 500);
  }
  return privateResponse(asset.body, 200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    "Vary": "Cookie"
  });
}

async function serveStaffRecords(request, env) {
  if (request.method !== "GET") {
    return privateJson({ error: "Method not allowed." }, 405);
  }
  if (!authIsConfigured(request, env)) {
    return privateJson({ error: "Staff sign-in is not configured." }, 503);
  }
  if (!await authenticatedEmail(request, env)) {
    return privateJson({ error: "Sign-in is required." }, 401);
  }

  const route = EXPORTS["/statistics/north-west"];
  const headers = { "Accept": "text/csv" };
  if (env.KOBO_TOKEN) headers.Authorization = `Token ${env.KOBO_TOKEN}`;

  let upstream;
  try {
    upstream = await fetch(route.url, {
      method: "GET",
      headers,
      redirect: "follow"
    });
  } catch (error) {
    console.error("Could not reach KoboToolbox for the staff directory.", error);
    return privateJson({ error: "Could not reach KoboToolbox." }, 502);
  }
  if (!upstream.ok) {
    console.error("KoboToolbox returned HTTP", upstream.status, "for the staff directory.");
    return privateJson({ error: `KoboToolbox returned HTTP ${upstream.status}.` }, 502);
  }

  const contentType = upstream.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("csv") &&
      !contentType.toLowerCase().includes("text/plain") &&
      !contentType.toLowerCase().includes("octet-stream")) {
    return privateJson({ error: "KoboToolbox did not return a CSV response." }, 502);
  }

  let rows;
  let correctedRows;
  try {
    const normalized = normalizeLegacyBirthDateRows(parseCsv(await upstream.text()));
    rows = normalized.rows;
    correctedRows = normalized.correctedRows;
  } catch (error) {
    console.error("Could not parse the KoboToolbox staff export.", error);
    return privateJson({ error: "Could not parse the KoboToolbox export." }, 502);
  }

  const columnCount = rows.reduce((count, row) => Math.max(count, row.length), 0);
  const headersInExport = Array.from({ length: columnCount }, (_, index) =>
    (rows[0][index] || "").trim() || `حقل ${index + 1}`
  );
  const records = rows.slice(1).map(row =>
    Array.from({ length: columnCount }, (_, index) => row[index] || "")
  );

  return privateJson({ headers: headersInExport, records, correctedRows }, 200);
}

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
    const url = new URL(request.url);
    if (url.pathname === "/auth/login") return startGoogleLogin(request, env);
    if (url.pathname === GOOGLE_CALLBACK_PATH) return completeGoogleLogin(request, env, url);
    if (url.pathname === "/auth/logout") {
      if (request.method !== "POST") {
        return privateResponse("Method not allowed.", 405, { "Allow": "POST" });
      }
      return privateResponse(
        "<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"utf-8\"><title>تم تسجيل الخروج</title><p>تم تسجيل الخروج من دليل القطاع.</p><a href=\"/staff/north-west\">تسجيل الدخول مجددًا</a>",
        200,
        {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
          "Set-Cookie": expiredCookie(STAFF_SESSION_COOKIE, "/")
        }
      );
    }
    if (url.pathname === STAFF_PAGE_PATH) return serveStaffPage(request, env);
    if (url.pathname === STAFF_RECORDS_PATH) return serveStaffRecords(request, env);

    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN;

    if (!allowedOrigin) {
      return new Response("Worker is not configured.", { status: 500 });
    }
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

    const route = EXPORTS[url.pathname];
    if (!route) {
      return response("Not found.", 404, origin, allowedOrigin);
    }

    const headers = { "Accept": "text/csv" };
    if (env.KOBO_TOKEN) {
      headers.Authorization = `Token ${env.KOBO_TOKEN}`;
    }

    let upstream;
    try {
      upstream = await fetch(route.url, {
        method: "GET",
        headers,
        redirect: "follow"
      });
    } catch (error) {
      console.error("Could not reach KoboToolbox.", error);
      return response("Could not reach KoboToolbox.", 502, origin, allowedOrigin);
    }

    if (!upstream.ok) {
      console.error("KoboToolbox returned HTTP", upstream.status, "for", new URL(request.url).pathname);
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

    if (route.format === "statistics") {
      let statistics;
      try {
        statistics = summarizeStatistics(await upstream.text());
      } catch (error) {
        console.error("Could not summarize the KoboToolbox export.", error);
        return response(
          "Could not summarize the KoboToolbox export. Check the CSV columns and values.",
          502,
          origin,
          allowedOrigin
        );
      }
      return response(
        JSON.stringify(statistics),
        200,
        origin,
        allowedOrigin,
        { "Content-Type": "application/json; charset=utf-8" }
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
  }
};
