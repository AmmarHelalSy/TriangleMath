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

async function signInAsStaff(nextPage = "/staff/north-west") {
  globalThis.fetch = async input => {
    if (String(input) === "https://oauth2.googleapis.com/token") {
      return Response.json({ access_token: "mock-google-access-token" });
    }
    if (String(input) === "https://openidconnect.googleapis.com/v1/userinfo") {
      return Response.json({ email: staffEmail, email_verified: true });
    }
    throw new Error("Unexpected sign-in request.");
  };
  const loginResponse = await worker.fetch(
    new Request(`${workerOrigin}/auth/login?next=${encodeURIComponent(nextPage)}`),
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
  assert.equal(callbackResponse.headers.get("location"), nextPage);
  return callbackResponse.headers.getSetCookie()
    .find(value => value.startsWith("triangle_math_staff_session="))
    .split(";")[0];
}

test("private records endpoint denies unauthenticated requests without contacting Kobo", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Unexpected upstream request.");
  };

  for (const pathname of [
    "/staff/api/north-west/records",
    "/staff/api/east/records"
  ]) {
    const response = await worker.fetch(
      new Request(`${workerOrigin}${pathname}`),
      env
    );
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("cache-control"), "no-store, private");
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  }
  assert.equal(fetchCalls, 0);
});

test("all-sectors staff page and records endpoint require sign-in", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Kobo must not be contacted.");
  };

  const pageResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/all`),
    env
  );
  assert.equal(pageResponse.status, 302);
  assert.equal(
    pageResponse.headers.get("location"),
    "/auth/login?next=%2Fstaff%2Fall"
  );

  const recordsResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/all/records`),
    env
  );
  assert.equal(recordsResponse.status, 401);
  assert.equal(fetchCalls, 0);
});

test("Kobo correction endpoints require an authenticated same-origin staff session", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    throw new Error("Kobo must not be contacted.");
  };

  for (const pathname of [
    "/staff/api/north-west/corrections/preview",
    "/staff/api/north-west/corrections/apply",
    "/staff/api/east/corrections/preview",
    "/staff/api/east/corrections/apply"
  ]) {
    const response = await worker.fetch(
      new Request(`${workerOrigin}${pathname}`, {
        method: "POST",
        headers: {
          Origin: workerOrigin,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ submissionId: 123, confirmation: true })
      }),
      env
    );
    assert.equal(response.status, 401);
  }
  assert.equal(fetchCalls, 0);
});

test("Kobo correction requires a preview, explicit confirmation, and unchanged source values", async () => {
  const sessionCookie = await signInAsStaff();
  const survey = [
    { type: "date", $autoname: "birth_date", "label::Arabic (ar)": "تاريخ الميلاد" },
    { type: "date", $autoname: "alternate_birth_date", "label::Arabic (ar)": "تاريخ الميلاد البديل اذا لم ينجح السابق" },
    { type: "text", $autoname: "phone", "label::Arabic (ar)": "رقم الهاتف" },
    { type: "select_one residence", $autoname: "residence", "label::Arabic (ar)": "وضع الإقامة" },
    { type: "text", $autoname: "house_number", "label::Arabic (ar)": "رقم المنزل" },
    { type: "text", $autoname: "road", "label::Arabic (ar)": "الطريق" },
    { type: "select_one sector", $autoname: "sector", "label::Arabic (ar)": "القطاع" },
    { type: "text", $autoname: "notes", "label::Arabic (ar)": "ملاحظات" }
  ];
  const record = {
    _id: 123,
    birth_date: "1989-09-01",
    alternate_birth_date: "0957881240",
    phone: "_",
    residence: "00186",
    house_number: "D02",
    road: "_____3",
    sector: "الخالدية",
    notes: ""
  };
  let updateCalls = 0;
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    if (url.endsWith("/content/?format=json")) {
      return Response.json({ data: { survey } });
    }
    if (url.endsWith("/data/123/?format=json")) {
      return Response.json({ ...record });
    }
    if (url.endsWith("/data/bulk/")) {
      updateCalls++;
      assert.equal(init.method, "PATCH");
      const body = JSON.parse(init.body);
      assert.deepEqual(body.payload.submission_ids, [123]);
      assert.deepEqual(body.payload.data, {
        alternate_birth_date: "",
        phone: "0957881240",
        residence: "_",
        house_number: "00186",
        road: "D02",
        sector: "_____3",
        notes: "الخالدية"
      });
      Object.assign(record, body.payload.data);
      return Response.json({ updated: 1 });
    }
    throw new Error("Unexpected Kobo request: " + url);
  };

  const previewResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/corrections/preview`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ submissionId: 123 })
    }),
    env
  );
  assert.equal(previewResponse.status, 200);
  const preview = await previewResponse.json();
  assert.equal(preview.preview.length, survey.length);
  assert.deepEqual(preview.preview[0], {
    label: "تاريخ الميلاد",
    before: "1989-09-01",
    after: "1989-09-01"
  });
  const alternateDatePreview = preview.preview.find(change =>
    change.label === "تاريخ الميلاد البديل اذا لم ينجح السابق"
  );
  assert.equal(alternateDatePreview.before, "0957881240");
  assert.equal(alternateDatePreview.after, "");
  assert.equal(updateCalls, 0);
  assert.equal(record.alternate_birth_date, "0957881240");

  const missingConfirmation = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/corrections/apply`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        submissionId: 123,
        reviewToken: preview.reviewToken,
        confirmation: false
      })
    }),
    env
  );
  assert.equal(missingConfirmation.status, 400);
  assert.equal(updateCalls, 0);

  record.notes = "changed after preview";
  const stalePreview = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/corrections/apply`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        submissionId: 123,
        reviewToken: preview.reviewToken,
        confirmation: true
      })
    }),
    env
  );
  assert.equal(stalePreview.status, 409);
  assert.equal(updateCalls, 0);
  record.notes = "";

  const applyResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/corrections/apply`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        submissionId: 123,
        reviewToken: preview.reviewToken,
        confirmation: true
      })
    }),
    env
  );
  assert.equal(applyResponse.status, 200);
  assert.equal((await applyResponse.json()).success, true);
  assert.equal(updateCalls, 1);
  assert.equal(record.alternate_birth_date, "");
  assert.equal(record.phone, "0957881240");
  assert.equal(record.notes, "الخالدية");
});

test("east correction preview and approval target the east Kobo asset", async () => {
  const sessionCookie = await signInAsStaff("/staff/east");
  const base = "https://kf.kobotoolbox.org/api/v2/assets/aANBvz2WzdcwivjTaMXnW6";
  const survey = [
    { type: "date", name: "birth_date", label: "تاريخ الميلاد" },
    { type: "date", name: "alternate_birth_date", label: "تاريخ الميلاد البديل اذا لم ينجح السابق" },
    { type: "text", name: "phone", label: "رقم الهاتف" },
    { type: "select_one residence", name: "residence", label: "وضع الإقامة" },
    { type: "text", name: "house_number", label: "رقم المنزل" },
    { type: "text", name: "notes", label: "ملاحظات" }
  ];
  const record = {
    _id: 876,
    birth_date: "1989-09-01",
    alternate_birth_date: "0957881240",
    phone: "_",
    residence: "00186",
    house_number: "D02",
    notes: ""
  };
  let updateCalls = 0;
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    assert.ok(url.startsWith(base));
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    if (url === `${base}/content/?format=json`) {
      return Response.json({ data: { survey } });
    }
    if (url === `${base}/data/876/?format=json`) {
      return Response.json({ ...record });
    }
    if (url === `${base}/data/bulk/`) {
      updateCalls++;
      const body = JSON.parse(init.body);
      assert.deepEqual(body.payload.submission_ids, [876]);
      assert.deepEqual(body.payload.data, {
        alternate_birth_date: "",
        phone: "0957881240",
        residence: "_",
        house_number: "00186",
        notes: "D02"
      });
      Object.assign(record, body.payload.data);
      return Response.json({ updated: 1 });
    }
    throw new Error("Unexpected East asset request: " + url);
  };

  const previewResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/east/corrections/preview`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ submissionId: 876 })
    }),
    env
  );
  assert.equal(previewResponse.status, 200);
  const preview = await previewResponse.json();
  assert.equal(updateCalls, 0);

  const applyResponse = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/east/corrections/apply`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        submissionId: 876,
        reviewToken: preview.reviewToken,
        confirmation: true
      })
    }),
    env
  );
  assert.equal(applyResponse.status, 200);
  assert.equal(updateCalls, 1);
});

test("Kobo correction preview refuses to shift a non-empty final field", async () => {
  const sessionCookie = await signInAsStaff();
  const survey = [
    { type: "date", name: "birth_date", label: "تاريخ الميلاد" },
    { type: "date", name: "alternate_birth_date", label: "تاريخ الميلاد البديل اذا لم ينجح السابق" },
    { type: "text", name: "phone", label: "رقم الهاتف" },
    { type: "select_one residence", name: "residence", label: "وضع الإقامة" },
    { type: "text", name: "house_number", label: "رقم المنزل" },
    { type: "text", name: "final_field", label: "ملاحظات" }
  ];
  globalThis.fetch = async input => {
    const url = String(input);
    if (url.endsWith("/content/?format=json")) {
      return Response.json({ data: { survey } });
    }
    if (url.endsWith("/data/456/?format=json")) {
      return Response.json({
        _id: 456,
        birth_date: "1989-09-01",
        alternate_birth_date: "0957881240",
        phone: "_",
        residence: "00186",
        house_number: "D02",
        final_field: "must not be lost"
      });
    }
    throw new Error("A correction must not be written for this record.");
  };

  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/corrections/preview`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        Origin: workerOrigin,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ submissionId: 456 })
    }),
    env
  );
  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /آخر حقل/);
});

test("staff records expose original shifted rows for correction review", async () => {
  const sessionCookie = await signInAsStaff();
  globalThis.fetch = async (input, init = {}) => {
    assert.equal(String(input), "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv");
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    return new Response([
      "تاريخ الميلاد,تاريخ الميلاد البديل اذا لم ينجح السابق,رقم الهاتف,وضع الإقامة,رقم المنزل,_id",
      "1989-09-01,0957881240,_,00186,860909594",
      "1985-07-04,,0966851063,مقيم,00085,861947875"
    ].join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8" }
    });
  };
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`, {
      headers: { Cookie: sessionCookie }
    }),
    env
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.correctedRows, 1);
  assert.deepEqual(data.correctionCandidates.map(candidate => candidate.submissionId), [
    "860909594"
  ]);
  assert.deepEqual(data.correctionCandidates[0].sourceRecord, [
    "1989-09-01",
    "0957881240",
    "_",
    "00186",
    "860909594"
  ]);
  assert.deepEqual(data.records[0], [
    "1989-09-01",
    "0957881240",
    "_",
    "00186",
    "860909594",
    ""
  ]);
});

test("east staff records use only the configured east Kobo export", async () => {
  const sessionCookie = await signInAsStaff("/staff/east");
  globalThis.fetch = async (input, init = {}) => {
    assert.equal(
      String(input),
      "https://kf.kobotoolbox.org/api/v2/assets/aANBvz2WzdcwivjTaMXnW6/export-settings/es34wdGdQziZ2h9ruzxhqYN/data.csv"
    );
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    return new Response([
      "الاسم,الكنية,_id,_uuid",
      "مها,الشرق,7351,uuid-east"
    ].join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8" }
    });
  };
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/east/records`, {
      headers: { Cookie: sessionCookie }
    }),
    env
  );

  assert.equal(response.status, 200);
  const data = await response.json();
  assert.deepEqual(data.headers, ["الاسم", "الكنية", "_id", "_uuid"]);
  assert.deepEqual(data.records, [["مها", "الشرق", "7351", "uuid-east"]]);
  assert.equal(data.correctedRows, 0);
  assert.deepEqual(data.correctionCandidates, []);
});

test("staff correction candidates retain the Kobo ID when the source row has trailing metadata", async () => {
  const sessionCookie = await signInAsStaff();
  globalThis.fetch = async () => new Response([
    "تاريخ الميلاد,تاريخ الميلاد البديل اذا لم ينجح السابق,رقم الهاتف,وضع الإقامة,رقم المنزل,رقم القيد,_id,_uuid",
    "1989-09-01,0957881240,_,00186,,,860909594,123e4567-e89b-12d3-a456-426614174000"
  ].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8" }
  });
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`, {
      headers: { Cookie: sessionCookie }
    }),
    env
  );

  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.correctedRows, 1);
  assert.deepEqual(data.correctionCandidates.map(candidate => candidate.submissionId), [
    "860909594"
  ]);
});

test("private records endpoint remains unavailable until sign-in is configured", async () => {
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/north-west/records`),
    { ...env, ALLOWED_STAFF_EMAILS: "" }
  );

  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
});

test("staff pages redirect unauthenticated visitors to sign-in for the same sector", async () => {
  for (const [pathname, destination] of [
    ["/staff/north-west", "/staff/north-west"],
    ["/staff/east", "/staff/east"]
  ]) {
    const response = await worker.fetch(
      new Request(`${workerOrigin}${pathname}`),
      { ...env, ASSETS: { fetch: () => { throw new Error("Page must remain private."); } } }
    );

    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get("location"),
      `/auth/login?next=${encodeURIComponent(destination)}`
    );
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("east staff page renders the shared protected directory for the east sector", async () => {
  const sessionCookie = await signInAsStaff("/staff/east");
  let requestedAsset = "";
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/east`, {
      headers: { Cookie: sessionCookie }
    }),
    {
      ...env,
      ASSETS: {
        fetch: async request => {
          requestedAsset = new URL(request.url).pathname;
          return new Response(
            "<title>{{sectorTitle}}</title><body data-sector=\"{{sectorKey}}\"><a href=\"{{otherSectorPath}}\">{{otherSectorTitle}}</a>",
            { headers: { "Content-Type": "text/html" } }
          );
        }
      }
    }
  );

  assert.equal(response.status, 200);
  assert.equal(requestedAsset, "/staff-directory.html");
  const html = await response.text();
  assert.match(html, /<title>القطاع الشرقي<\/title>/);
  assert.match(html, /data-sector="east"/);
  assert.match(html, /href="\/staff\/middle-west">القطاع الغربي الأوسط/);
  assert.match(response.headers.get("content-security-policy"), /connect-src 'self'/);
  assert.match(response.headers.get("content-security-policy"), /img-src 'self'/);
});

test("all-sectors staff page renders the shared directory without correction controls", async () => {
  const sessionCookie = await signInAsStaff("/staff/all");
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/all`, {
      headers: { Cookie: sessionCookie }
    }),
    {
      ...env,
      ASSETS: {
        fetch: async () => new Response(
          '<h1>{{sectorTitle}}</h1><body data-sector="{{sectorKey}}"><p>{{directoryDescription}}</p><nav>{{allDirectoryLink}}</nav><a href="{{otherSectorPath}}">{{otherSectorTitle}}</a>'
        )
      }
    }
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<h1>جميع القطاعات<\/h1>/);
  assert.match(html, /data-sector="all"/);
  assert.match(html, /للتصحيحات افتح دليل القطاع المختص/);
  assert.match(html, /<nav><\/nav>/);
  assert.match(html, /href="\/staff\/north-west">القطاع الشمالي الغربي/);
});

test("staff logo is served as JPEG only to authenticated staff", async () => {
  const assetEnv = {
    ...env,
    ASSETS: {
      fetch: async request => {
        assert.equal(new URL(request.url).pathname, "/staff/assets/images/logo.jpg");
        return new Response(new Uint8Array([0xff, 0xd8, 0xff]));
      }
    }
  };
  const path = `${workerOrigin}/staff/assets/images/logo.jpg`;
  const unauthenticated = await worker.fetch(new Request(path), assetEnv);
  assert.equal(unauthenticated.status, 401);

  const sessionCookie = await signInAsStaff();
  const response = await worker.fetch(
    new Request(path, { headers: { Cookie: sessionCookie } }),
    assetEnv
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/jpeg");
});

test("jasmyah staff directory uses the requested Arabic title", async () => {
  const sessionCookie = await signInAsStaff("/staff/jasmyah");
  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/jasmyah`, {
      headers: { Cookie: sessionCookie }
    }),
    {
      ...env,
      ASSETS: {
        fetch: async () => new Response("<h1>{{sectorTitle}}</h1>")
      }
    }
  );
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "<h1>الجاسمية</h1>");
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
    ["1989-09-01", "0957881240", "_", "00186", "D02", ""],
    ["1985-07-04", "", "+963 969 048 506", "مقيم", "00085", "01"],
    ["1979-02-20", "٠٩٩٨٣٦٣٠٨٣", "_", "٠٠١٨٩", "٠١", ""],
    ["1971-08-22", "٠٩٥٥٨٤٥٧٦٩", "_", "00400", "01", ""],
    ["1983-01-01", "0968557942", "_", "", "01", "_____3"],
    ["1975-09-08", "0941555782", "", "00178", "01", "_____3"]
  ]);
  assert.equal(upstreamRequests.filter(request =>
    request.url === "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv"
  ).length, 1);
});

test("east statistics route uses the east export and never exposes raw records", async () => {
  const eastCsv = [
    "__002,تاريخ الميلاد,تاريخ الميلاد البديل اذا لم ينجح السابق,رقم الهاتف,وضع الإقامة,رقم المنزل,__013,_id",
    "4,1989-09-01,0957881240,_,00186,D02,_east_1,7351",
    "2,1985-07-04,,0966851063,مقيم,00085,_east_2,7352"
  ].join("\n");
  globalThis.fetch = async (input, init = {}) => {
    assert.equal(
      String(input),
      "https://kf.kobotoolbox.org/api/v2/assets/aANBvz2WzdcwivjTaMXnW6/export-settings/es34wdGdQziZ2h9ruzxhqYN/data.csv"
    );
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    return new Response(eastCsv, {
      headers: { "Content-Type": "text/csv; charset=utf-8" }
    });
  };

  const response = await worker.fetch(
    new Request(`${workerOrigin}/statistics/east`, {
      headers: { Origin: env.ALLOWED_ORIGIN }
    }),
    env
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.households, 2);
  assert.equal(data.individuals, 6);
  assert.equal(JSON.stringify(data).includes("مها"), false);
  assert.equal(JSON.stringify(data).includes("7351"), false);
  assert.ok(Array.isArray(data.breakdowns));
});

test("the remaining sector routes use only their configured Kobo exports", async () => {
  const sectors = [
    ["middle-west", "anJJVQhZAKcrznEmGMH3gK", "esaLJDddxkWGSkebdxHWnta"],
    ["south-west", "ayYoTGYb6Fbei8fxDcEGYc", "esEj2Cm8UQvrkd9ZjzBm6pK"],
    ["gasbiyah", "a2wkqJBTD56tS83g2DhvBh", "esm2vfkEprYEtbVCY3Pr5Vw"],
    ["khaldyah", "aoDA8Qp5wCyc3suyNftLq8", "esnULztbLxFPjbJJ2oYPxZA"],
    ["diffah", "aVAkaVTE4jKXbX6C8KRt3t", "es8m4ifbaLqs9jPk6ZVW44J"],
    ["hbub-alrih", "aZfWLZCpzS2xPWyu24APon", "eswvQJiaqu3KEWkzMrxqBQU"],
    ["jasmyah", "aiS2YTWUbprnByeDVKj7Xq", "esv2vi3aGCKU2wC6Lmf68GP"],
    ["jludiya", "a7Ahqkt3PA28S9VkqKsMps", "esQJJDBJ2NKk9KFx3so3HCG"],
    ["aboudiyah", "aURJ2yvCPBua87V8DACs7L", "esBW3Qx9RdtJbqwQ4Shn6En"],
    ["aminiyah", "aSeDzKEsHhfH3rsua5wWHv", "esYam6gTNw9Rrw7XM5C74Qw"]
  ];
  const sessionCookie = await signInAsStaff("/staff/middle-west");
  for (const [key, assetUid, exportUid] of sectors) {
    const expectedUrl =
      `https://kf.kobotoolbox.org/api/v2/assets/${assetUid}/export-settings/${exportUid}/data.csv`;
    globalThis.fetch = async (input, init = {}) => {
      assert.equal(String(input), expectedUrl);
      assert.equal(init.headers.Authorization, "Token test-kobo-token");
      return new Response(
        "__002,__010,__013,__014,__015,__016,__017,__018,__019,__020,__023,__025\n2,_,_,_,0%,_,_,_,_,_,__,__",
        { headers: { "Content-Type": "text/csv; charset=utf-8" } }
      );
    };

    const statsResponse = await worker.fetch(
      new Request(`${workerOrigin}/statistics/${key}`, {
        headers: { Origin: env.ALLOWED_ORIGIN }
      }),
      env
    );
    assert.equal(statsResponse.status, 200, key);
    const statistics = await statsResponse.json();
    assert.equal(statistics.households, 1, key);
    assert.equal(statistics.individuals, 2, key);
  }

  for (const [key, assetUid, exportUid] of sectors) {
    const expectedUrl =
      `https://kf.kobotoolbox.org/api/v2/assets/${assetUid}/export-settings/${exportUid}/data.csv`;
    globalThis.fetch = async (input, init = {}) => {
      assert.equal(String(input), expectedUrl);
      assert.equal(init.headers.Authorization, "Token test-kobo-token");
      return new Response("_id,_uuid\n123,uuid", {
        headers: { "Content-Type": "text/csv; charset=utf-8" }
      });
    };
    const recordsResponse = await worker.fetch(
      new Request(`${workerOrigin}/staff/api/${key}/records`, {
        headers: { Cookie: sessionCookie }
      }),
      env
    );
    assert.equal(recordsResponse.status, 200, key);
    assert.deepEqual((await recordsResponse.json()).records, [["123", "uuid"]], key);
  }
});

test("all-sectors directory combines and aligns every protected Kobo export", async () => {
  const sectorExports = [
    ["north-west", "aT7dXANQGqFnZkhPZuxvW7", "esSPeXoh4iY8RfiTfKk8T7Q"],
    ["east", "aANBvz2WzdcwivjTaMXnW6", "es34wdGdQziZ2h9ruzxhqYN"],
    ["middle-west", "anJJVQhZAKcrznEmGMH3gK", "esaLJDddxkWGSkebdxHWnta"],
    ["south-west", "ayYoTGYb6Fbei8fxDcEGYc", "esEj2Cm8UQvrkd9ZjzBm6pK"],
    ["gasbiyah", "a2wkqJBTD56tS83g2DhvBh", "esm2vfkEprYEtbVCY3Pr5Vw"],
    ["khaldyah", "aoDA8Qp5wCyc3suyNftLq8", "esnULztbLxFPjbJJ2oYPxZA"],
    ["diffah", "aVAkaVTE4jKXbX6C8KRt3t", "es8m4ifbaLqs9jPk6ZVW44J"],
    ["hbub-alrih", "aZfWLZCpzS2xPWyu24APon", "eswvQJiaqu3KEWkzMrxqBQU"],
    ["jasmyah", "aiS2YTWUbprnByeDVKj7Xq", "esv2vi3aGCKU2wC6Lmf68GP"],
    ["jludiya", "a7Ahqkt3PA28S9VkqKsMps", "esQJJDBJ2NKk9KFx3so3HCG"],
    ["aboudiyah", "aURJ2yvCPBua87V8DACs7L", "esBW3Qx9RdtJbqwQ4Shn6En"],
    ["aminiyah", "aSeDzKEsHhfH3rsua5wWHv", "esYam6gTNw9Rrw7XM5C74Qw"]
  ];
  const expectedUrls = new Set(sectorExports.map(([, assetUid, exportUid]) =>
    `https://kf.kobotoolbox.org/api/v2/assets/${assetUid}/export-settings/${exportUid}/data.csv`
  ));
  const sessionCookie = await signInAsStaff("/staff/all");
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    assert.ok(expectedUrls.delete(url), `Unexpected or duplicate Kobo URL: ${url}`);
    assert.equal(init.headers.Authorization, "Token test-kobo-token");
    const csv = url.includes("/aANBvz2WzdcwivjTaMXnW6/")
      ? "اسم الجد,الكنية,الاسم,القطاع,اسم الأب,ملاحظة\nزيد,خالد,فاطمة,داخلي,عبد السلام,صف إضافي"
      : "الاسم,الكنية,اسم الأب,اسم الجد,القطاع\nأحمد,العزو,محمد,علي,داخلي";
    return new Response(csv, {
      headers: { "Content-Type": "text/csv; charset=utf-8" }
    });
  };

  const response = await worker.fetch(
    new Request(`${workerOrigin}/staff/api/all/records`, {
      headers: { Cookie: sessionCookie }
    }),
    env
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  assert.equal(expectedUrls.size, 0);
  const data = await response.json();
  assert.equal(data.records.length, 12);
  assert.equal(data.headers[0], "مصدر السجل");
  assert.deepEqual(data.correctionCandidates, []);
  const sourceIndex = data.headers.indexOf("مصدر السجل");
  const nameIndex = data.headers.indexOf("الاسم");
  const noteIndex = data.headers.indexOf("ملاحظة");
  const eastRecord = data.records.find(record => record[sourceIndex] === "القطاع الشرقي");
  assert.equal(eastRecord[nameIndex], "فاطمة");
  assert.equal(eastRecord[noteIndex], "صف إضافي");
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
