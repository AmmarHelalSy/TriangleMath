import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, beforeEach, test } from "node:test";

const workerSource = await readFile(new URL("../index.js", import.meta.url), "utf8");
const { default: worker } = await import(
  `data:text/javascript;base64,${Buffer.from(workerSource).toString("base64")}`
);

const workerOrigin = "https://worker.test";
const staffEmail = "staff@example.test";
const env = {
  ALLOWED_ORIGIN: "https://ammarhelalsy.github.io",
  ALLOWED_STAFF_EMAILS: staffEmail,
  GOOGLE_CLIENT_ID: "test-client-id",
  GOOGLE_CLIENT_SECRET: "test-client-secret",
  GOOGLE_REDIRECT_URI: `${workerOrigin}/auth/callback`,
  SESSION_SECRET: "test-session-secret-with-at-least-32-bytes",
  KOBO_TOKEN: "test-kobo-token"
};
const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("private records endpoint denies unauthenticated requests without contacting Kobo", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Unexpected upstream request.");
  };

  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`),
    env
  );

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.equal(fetchCalls, 0);
});

test("private records endpoint remains unavailable until sign-in is configured", async () => {
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`),
    { ...env, ALLOWED_STAFF_EMAILS: "" }
  );

  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
});

test("staff page redirects unauthenticated visitors to sign-in", async () => {
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/north-west`),
    { ...env, ASSETS: { fetch: () => { throw new Error("Page must remain private."); } } }
  );

  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/auth/login");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("allowlisted Google sign-in unlocks every exported column for the staff API", async () => {
  const upstreamRequests = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    upstreamRequests.push({ url, init });
    if (url === "https://oauth2.googleapis.com/token") {
      return Response.json({ access_token: "mock-google-access-token" });
    }
    if (url === "https://openidconnect.googleapis.com/v1/userinfo") {
      return Response.json({ email: staffEmail, email_verified: true });
    }
    if (url === "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv") {
      assert.equal(init.headers.Authorization, "Token test-kobo-token");
      return new Response(
        [
          "تاريخ الميلاد,تاريخ الميلاد البديل اذا لم ينجح السابق,رقم الهاتف,وضع الإقامة,رقم المنزل,الطريق",
          "1989-09-01,0957881240,_,00186,D02",
          "1985-07-04,,+963 969 048 506,مقيم,00085,01",
          "1979-02-20,٠٩٩٨٣٦٣٠٨٣,_,٠٠١٨٩,٠١",
          "1971-08-22,٠٩٥٥٨٤٥٧٦٩,_,00400,01",
          "1983-01-01,0968557942,_,,01,_____3",
          "1975-09-08,0941555782,,00178,01,_____3"
        ].join("\n"),
        { headers: { "Content-Type": "text/csv; charset=utf-8" } }
      );
    }
    throw new Error("Unexpected fetch URL: " + url);
  };

  const loginResponse = await worker.fetch(
    new Request(`${workerOrigin}/auth/login`),
    env
  );
  assert.equal(loginResponse.status, 302);
  const authorizationUrl = new URL(loginResponse.headers.get("location"));
  assert.equal(authorizationUrl.origin, "https://accounts.google.com");
  assert.equal(authorizationUrl.searchParams.get("redirect_uri"), env.GOOGLE_REDIRECT_URI);
  assert.equal(authorizationUrl.searchParams.get("code_challenge_method"), "S256");
  const stateCookie = loginResponse.headers.get("set-cookie").split(";")[0];

  const callbackUrl = new URL(`${workerOrigin}/auth/callback`);
  callbackUrl.searchParams.set("code", "mock-oauth-code");
  callbackUrl.searchParams.set("state", authorizationUrl.searchParams.get("state"));
  const callbackResponse = await worker.fetch(
    new Request(callbackUrl, { headers: { Cookie: stateCookie } }),
    env
  );
  assert.equal(callbackResponse.status, 302);
  assert.equal(callbackResponse.headers.get("location"), "/staff/north-west");
  const sessionCookie = callbackResponse.headers.getSetCookie()
    .find(value => value.startsWith("triangle_math_staff_session="))
    .split(";")[0];

  const [cookieName, sessionValue] = sessionCookie.split("=");
  const [payload, signature] = sessionValue.split(".");
  const tamperedPayload = (payload[0] === "A" ? "B" : "A") + payload.slice(1);
  const tamperedResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`, {
      headers: { Cookie: `${cookieName}=${tamperedPayload}.${signature}` }
    }),
    env
  );
  assert.equal(tamperedResponse.status, 401);

  const recordsResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`, {
      headers: { Cookie: sessionCookie, Origin: "https://untrusted.example" }
    }),
    env
  );
  assert.equal(recordsResponse.status, 200);
  assert.equal(recordsResponse.headers.get("cache-control"), "no-store, private");
  assert.equal(recordsResponse.headers.get("access-control-allow-origin"), null);
  const data = await recordsResponse.json();
  assert.equal(data.correctedRows, 5);
  assert.deepEqual(data.headers.slice(0, 6), [
    "تاريخ الميلاد",
    "تاريخ الميلاد البديل اذا لم ينجح السابق",
    "رقم الهاتف",
    "وضع الإقامة",
    "رقم المنزل",
    "الطريق"
  ]);
  assert.deepEqual(data.records.map(record => record.slice(0, 6)), [
    ["1989-09-01", "", "0957881240", "_", "00186", "D02"],
    ["1985-07-04", "", "+963 969 048 506", "مقيم", "00085", "01"],
    ["1979-02-20", "", "٠٩٩٨٣٦٣٠٨٣", "_", "٠٠١٨٩", "٠١"],
    ["1971-08-22", "", "٠٩٥٥٨٤٥٧٦٩", "_", "00400", "01"],
    ["1983-01-01", "", "0968557942", "_", "", "01"],
    ["1975-09-08", "", "0941555782", "", "00178", "01"]
  ]);
  assert.equal(upstreamRequests.filter(request =>
    request.url === "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv"
  ).length, 1);
});

test("north-west statistics aggregate correctly aligned legacy rows", async () => {
  const headers = [
    "عدد الأفراد",
    "تاريخ الميلاد",
    "تاريخ الميلاد البديل اذا لم ينجح السابق",
    "رقم الهاتف",
    "وضع الإقامة",
    "رقم المنزل",
    "الطريق",
    "القطاع",
    "وضع المنزل",
    "نسبة الهدم",
    "الجنس",
    "الحالة الاجتماعية",
    "هل يستفيد البيت من الصرف الصحي للقرية",
    "هل يستفيد البيت من الكهرباء",
    "هل يستفيد البيت من مياه الشرب",
    "البيت",
    "حاله التقاعد"
  ];
  const csv = [
    headers.join(","),
    "6,1989-09-01,٠٩٩٨٣٦٣٠٨٣,_,٠٠١٨٩,D02,قطاع الغاصبية,هدم جزئي,20%,ذكر,متزوج/متزوجة,نعم,نعم,نعم,بيت ملك,غير ذلك",
    "4,1994-01-03,,0997068310,مقيم,00084,01,القطاع الغربي الشمالي,سليم,0%,ذكر,متزوج/متزوجة,نعم,نعم,نعم,بيت ملك,غير ذلك"
  ].join("\n");
  globalThis.fetch = async () => new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8" }
  });

  const response = await worker.fetch(
    new Request(`${workerOrigin}/statistics/north-west`, {
      headers: { Origin: env.ALLOWED_ORIGIN }
    }),
    env
  );
  assert.equal(response.status, 200);
  const statistics = await response.json();
  assert.equal(statistics.households, 2);
  assert.equal(statistics.individuals, 10);
  const residence = statistics.breakdowns.find(item => item.key === "residenceStatus");
  assert.equal(residence.items.find(item => item.label === "وافد حديثاً").count, 1);
  assert.equal(residence.items.find(item => item.label === "مقيم").count, 1);
  const sector = statistics.breakdowns.find(item => item.key === "sector");
  assert.equal(sector.items.find(item => item.label === "قطاع الغاصبية").count, 1);
  assert.equal(sector.items.find(item => item.label === "القطاع الغربي الشمالي").count, 1);
});

test("non-allowlisted Google accounts do not receive a staff session", async () => {
  globalThis.fetch = async input => {
    if (String(input) === "https://oauth2.googleapis.com/token") {
      return Response.json({ access_token: "mock-google-access-token" });
    }
    if (String(input) === "https://openidconnect.googleapis.com/v1/userinfo") {
      return Response.json({ email: "other@example.test", email_verified: true });
    }
    throw new Error("Unexpected upstream request.");
  };

  const loginResponse = await worker.fetch(
    new Request(`${workerOrigin}/auth/login`),
    env
  );
  const authorizationUrl = new URL(loginResponse.headers.get("location"));
  const callbackUrl = new URL(`${workerOrigin}/auth/callback`);
  callbackUrl.searchParams.set("code", "mock-oauth-code");
  callbackUrl.searchParams.set("state", authorizationUrl.searchParams.get("state"));
  const callbackResponse = await worker.fetch(
    new Request(callbackUrl, {
      headers: { Cookie: loginResponse.headers.get("set-cookie").split(";")[0] }
    }),
    env
  );

  assert.equal(callbackResponse.status, 403);
  assert.equal(callbackResponse.headers.getSetCookie().some(value =>
    value.startsWith("triangle_math_staff_session=")
  ), false);
});

test("OAuth callback rejects an invalid state before contacting Google", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Google must not be contacted.");
  };

  const response = await worker.fetch(
    new Request(`${workerOrigin}/auth/callback?code=mock-code&state=wrong`, {
      headers: { Cookie: "triangle_math_oauth_state=state.verifier_string_with_valid_length_1234567890" }
    }),
    env
  );

  assert.equal(response.status, 400);
  assert.equal(fetchCalls, 0);
});
