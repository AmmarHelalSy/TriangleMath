const EXPORTS = {
  "/": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/azBfuZjsc6h8ohA9VgnxsE/export-settings/esyb5CdRevsC3cmhhxAwC6q/data.csv",
    format: "csv"
  },
  "/statistics/north-west": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aT7dXANQGqFnZkhPZuxvW7/export-settings/esSPeXoh4iY8RfiTfKk8T7Q/data.csv",
    format: "statistics"
  },
  "/statistics/east": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aANBvz2WzdcwivjTaMXnW6/export-settings/es34wdGdQziZ2h9ruzxhqYN/data.csv",
    format: "statistics"
  },
  "/statistics/middle-west": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/anJJVQhZAKcrznEmGMH3gK/export-settings/esaLJDddxkWGSkebdxHWnta/data.csv",
    format: "statistics"
  },
  "/statistics/south-west": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/ayYoTGYb6Fbei8fxDcEGYc/export-settings/esEj2Cm8UQvrkd9ZjzBm6pK/data.csv",
    format: "statistics"
  },
  "/statistics/gasbiyah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/a2wkqJBTD56tS83g2DhvBh/export-settings/esm2vfkEprYEtbVCY3Pr5Vw/data.csv",
    format: "statistics"
  },
  "/statistics/khaldyah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aoDA8Qp5wCyc3suyNftLq8/export-settings/esnULztbLxFPjbJJ2oYPxZA/data.csv",
    format: "statistics"
  },
  "/statistics/diffah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aVAkaVTE4jKXbX6C8KRt3t/export-settings/es8m4ifbaLqs9jPk6ZVW44J/data.csv",
    format: "statistics"
  },
  "/statistics/hbub-alrih": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aZfWLZCpzS2xPWyu24APon/export-settings/eswvQJiaqu3KEWkzMrxqBQU/data.csv",
    format: "statistics"
  },
  "/statistics/jasmyah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aiS2YTWUbprnByeDVKj7Xq/export-settings/esv2vi3aGCKU2wC6Lmf68GP/data.csv",
    format: "statistics"
  },
  "/statistics/jludiya": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/a7Ahqkt3PA28S9VkqKsMps/export-settings/esQJJDBJ2NKk9KFx3so3HCG/data.csv",
    format: "statistics"
  },
  "/statistics/aboudiyah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aURJ2yvCPBua87V8DACs7L/export-settings/esBW3Qx9RdtJbqwQ4Shn6En/data.csv",
    format: "statistics"
  },
  "/statistics/aminiyah": {
    url: "https://kf.kobotoolbox.org/api/v2/assets/aSeDzKEsHhfH3rsua5wWHv/export-settings/esYam6gTNw9Rrw7XM5C74Qw/data.csv",
    format: "statistics"
  }
};

const STAFF_ASSET_PATHS = new Set([
  "/staff/assets/css/base.css",
  "/staff/assets/css/directory.css",
  "/staff/assets/css/table.css",
  "/staff/assets/css/dialog.css",
  "/staff/assets/css/responsive.css",
  "/staff/assets/css/brand.css",
  "/staff/assets/images/logo.jpg",
  "/staff/assets/js/utils.js",
  "/staff/assets/js/api.js",
  "/staff/assets/js/table.js",
  "/staff/assets/js/records.js",
  "/staff/assets/js/corrections.js",
  "/staff/assets/js/main.js",
]);
const GOOGLE_CALLBACK_PATH = "/auth/callback";
const STAFF_SESSION_COOKIE = "triangle_math_staff_session";
const OAUTH_STATE_COOKIE = "triangle_math_oauth_state";
const STAFF_SESSION_TTL = 8 * 60 * 60;
const OAUTH_STATE_TTL = 10 * 60;
const CORRECTION_REVIEW_TTL = 10 * 60;
const STAFF_SECTORS = {
  "north-west": {
    key: "north-west",
    title: "القطاع الشمالي الغربي",
    pagePath: "/staff/north-west",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/north-west/records",
    correctionPreviewPath: "/staff/api/north-west/corrections/preview",
    correctionApplyPath: "/staff/api/north-west/corrections/apply",
    exportUrl: EXPORTS["/statistics/north-west"].url,
    assetUid: "aT7dXANQGqFnZkhPZuxvW7"
  },
  east: {
    key: "east",
    title: "القطاع الشرقي",
    pagePath: "/staff/east",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/east/records",
    correctionPreviewPath: "/staff/api/east/corrections/preview",
    correctionApplyPath: "/staff/api/east/corrections/apply",
    exportUrl: "https://kf.kobotoolbox.org/api/v2/assets/aANBvz2WzdcwivjTaMXnW6/export-settings/es34wdGdQziZ2h9ruzxhqYN/data.csv",
    assetUid: "aANBvz2WzdcwivjTaMXnW6"
  },
  "middle-west": {
    key: "middle-west",
    title: "القطاع الغربي الأوسط",
    pagePath: "/staff/middle-west",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/middle-west/records",
    correctionPreviewPath: "/staff/api/middle-west/corrections/preview",
    correctionApplyPath: "/staff/api/middle-west/corrections/apply",
    exportUrl: EXPORTS["/statistics/middle-west"].url,
    assetUid: "anJJVQhZAKcrznEmGMH3gK"
  },
  "south-west": {
    key: "south-west",
    title: "القطاع الغربي الجنوبي",
    pagePath: "/staff/south-west",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/south-west/records",
    correctionPreviewPath: "/staff/api/south-west/corrections/preview",
    correctionApplyPath: "/staff/api/south-west/corrections/apply",
    exportUrl: EXPORTS["/statistics/south-west"].url,
    assetUid: "ayYoTGYb6Fbei8fxDcEGYc"
  },
  gasbiyah: {
    key: "gasbiyah",
    title: "قطاع الغاصبية",
    pagePath: "/staff/gasbiyah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/gasbiyah/records",
    correctionPreviewPath: "/staff/api/gasbiyah/corrections/preview",
    correctionApplyPath: "/staff/api/gasbiyah/corrections/apply",
    exportUrl: EXPORTS["/statistics/gasbiyah"].url,
    assetUid: "a2wkqJBTD56tS83g2DhvBh"
  },
  khaldyah: {
    key: "khaldyah",
    title: "الخالدية",
    pagePath: "/staff/khaldyah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/khaldyah/records",
    correctionPreviewPath: "/staff/api/khaldyah/corrections/preview",
    correctionApplyPath: "/staff/api/khaldyah/corrections/apply",
    exportUrl: EXPORTS["/statistics/khaldyah"].url,
    assetUid: "aoDA8Qp5wCyc3suyNftLq8"
  },
  diffah: {
    key: "diffah",
    title: "الضفة",
    pagePath: "/staff/diffah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/diffah/records",
    correctionPreviewPath: "/staff/api/diffah/corrections/preview",
    correctionApplyPath: "/staff/api/diffah/corrections/apply",
    exportUrl: EXPORTS["/statistics/diffah"].url,
    assetUid: "aVAkaVTE4jKXbX6C8KRt3t"
  },
  "hbub-alrih": {
    key: "hbub-alrih",
    title: "هبوب الريح",
    pagePath: "/staff/hbub-alrih",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/hbub-alrih/records",
    correctionPreviewPath: "/staff/api/hbub-alrih/corrections/preview",
    correctionApplyPath: "/staff/api/hbub-alrih/corrections/apply",
    exportUrl: EXPORTS["/statistics/hbub-alrih"].url,
    assetUid: "aZfWLZCpzS2xPWyu24APon"
  },
  jasmyah: {
    key: "jasmyah",
    title: "الجاسمية",
    pagePath: "/staff/jasmyah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/jasmyah/records",
    correctionPreviewPath: "/staff/api/jasmyah/corrections/preview",
    correctionApplyPath: "/staff/api/jasmyah/corrections/apply",
    exportUrl: EXPORTS["/statistics/jasmyah"].url,
    assetUid: "aiS2YTWUbprnByeDVKj7Xq"
  },
  jludiya: {
    key: "jludiya",
    title: "الجلودية",
    pagePath: "/staff/jludiya",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/jludiya/records",
    correctionPreviewPath: "/staff/api/jludiya/corrections/preview",
    correctionApplyPath: "/staff/api/jludiya/corrections/apply",
    exportUrl: EXPORTS["/statistics/jludiya"].url,
    assetUid: "a7Ahqkt3PA28S9VkqKsMps"
  },
  aboudiyah: {
    key: "aboudiyah",
    title: "العبودية",
    pagePath: "/staff/aboudiyah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/aboudiyah/records",
    correctionPreviewPath: "/staff/api/aboudiyah/corrections/preview",
    correctionApplyPath: "/staff/api/aboudiyah/corrections/apply",
    exportUrl: EXPORTS["/statistics/aboudiyah"].url,
    assetUid: "aURJ2yvCPBua87V8DACs7L"
  },
  aminiyah: {
    key: "aminiyah",
    title: "الأمينية",
    pagePath: "/staff/aminiyah",
    pageAssetPath: "/staff-directory.html",
    recordsPath: "/staff/api/aminiyah/records",
    correctionPreviewPath: "/staff/api/aminiyah/corrections/preview",
    correctionApplyPath: "/staff/api/aminiyah/corrections/apply",
    exportUrl: EXPORTS["/statistics/aminiyah"].url,
    assetUid: "aSeDzKEsHhfH3rsua5wWHv"
  }
};
const DEFAULT_STAFF_SECTOR = STAFF_SECTORS["north-west"];
const ALL_STAFF_DIRECTORY = {
  key: "all",
  title: "جميع القطاعات",
  pagePath: "/staff/all",
  pageAssetPath: "/staff-directory.html"
};
const STAFF_SECTORS_BY_KEY = new Map([
  ...Object.entries(STAFF_SECTORS),
  [ALL_STAFF_DIRECTORY.key, ALL_STAFF_DIRECTORY]
]);
const STAFF_SECTOR_LIST = Object.values(STAFF_SECTORS);
const STAFF_SECTORS_BY_PAGE_PATH = new Map(
  [
    ...STAFF_SECTOR_LIST.map(sector => [sector.pagePath, sector]),
    [ALL_STAFF_DIRECTORY.pagePath, ALL_STAFF_DIRECTORY]
  ]
);
const STAFF_ALL_RECORDS_PATH = "/staff/api/all/records";
const STAFF_SECTORS_BY_RECORDS_PATH = new Map(
  Object.values(STAFF_SECTORS).map(sector => [sector.recordsPath, sector])
);
const STAFF_SECTORS_BY_PREVIEW_PATH = new Map(
  Object.values(STAFF_SECTORS).map(sector => [sector.correctionPreviewPath, sector])
);
const STAFF_SECTORS_BY_APPLY_PATH = new Map(
  Object.values(STAFF_SECTORS).map(sector => [sector.correctionApplyPath, sector])
);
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
  const submissionIdIndex = findColumn(headers, ["_id"]);

  if (birthDateIndex < 0 ||
      alternateBirthDateIndex !== birthDateIndex + 1 ||
      phoneIndex !== alternateBirthDateIndex + 1 ||
      residenceIndex !== phoneIndex + 1 ||
      houseNumberIndex !== residenceIndex + 1) {
    return { rows, correctedRows: 0, correctionCandidates: [] };
  }

  let correctedRows = 0;
  const correctionCandidates = [];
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
    const sourceSubmissionId = submissionIdIndex >= 0
      ? row[submissionIdIndex]
      : "";
    const normalizedSubmissionId = submissionIdIndex >= 0
      ? normalizedRow[submissionIdIndex]
      : "";
    const submissionId = /^\d+$/.test(sourceSubmissionId || "")
      ? sourceSubmissionId
      : !sourceSubmissionId && /^\d+$/.test(normalizedSubmissionId || "")
        ? normalizedSubmissionId
        : "";
    if (/^\d+$/.test(submissionId || "")) {
      correctionCandidates.push({ submissionId, sourceRecord: row });
    }
  }
  return { rows: normalizedRows, correctedRows, correctionCandidates };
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
      return null;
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
  }).filter(Boolean);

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

  const requestedPath = new URL(request.url).searchParams.get("next");
  const destination = STAFF_SECTORS_BY_PAGE_PATH.get(requestedPath) || DEFAULT_STAFF_SECTOR;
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
    cookie(
      OAUTH_STATE_COOKIE,
      `${state}.${verifier}.${destination.key}`,
      GOOGLE_CALLBACK_PATH,
      OAUTH_STATE_TTL
    )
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
  const destination = stateCookie.length === 3
    ? STAFF_SECTORS_BY_KEY.get(stateCookie[2])
    : stateCookie.length === 2
      ? DEFAULT_STAFF_SECTOR
      : null;
  if (!destination ||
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
  return redirectResponse(destination.pagePath, [
    clearState,
    cookie(STAFF_SESSION_COOKIE, session, "/", STAFF_SESSION_TTL)
  ]);
}

async function serveStaffPage(request, env, sector) {
  if (request.method !== "GET") {
    return privateResponse("Method not allowed.", 405, { "Allow": "GET" });
  }
  if (!authIsConfigured(request, env)) return loginConfigurationError();
  if (!await authenticatedEmail(request, env)) {
    return redirectResponse(`/auth/login?next=${encodeURIComponent(sector.pagePath)}`);
  }
  if (!env.ASSETS) {
    return privateResponse("The staff directory page is not configured.", 503);
  }

  const assetUrl = new URL(sector.pageAssetPath, request.url);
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
  const sectorIndex = STAFF_SECTOR_LIST.indexOf(sector);
  const otherSector = STAFF_SECTOR_LIST[
    sectorIndex < 0 ? 0 : (sectorIndex + 1) % STAFF_SECTOR_LIST.length
  ];
  const allDirectoryLink = sector.key === ALL_STAFF_DIRECTORY.key
    ? ""
    : '<a href="/staff/all">دليل سجلات جميع القطاعات</a>';
  const directoryDescription = sector.key === ALL_STAFF_DIRECTORY.key
    ? "يعرض هذا الدليل السجلات كما وردت في صادرات Kobo لجميع القطاعات. يمكنك البحث والتصفية حسب القطاع أو حقول الاسم؛ للتصحيحات افتح دليل القطاع المختص. الوصول مخصص للموظفين المخولين."
    : "كل صف يعرض قيم Kobo الأصلية دون إعادة محاذاة تلقائية. تُرتّب النتائج حسب الاسم، ثم الكنية، ثم اسم الأب، ثم اسم الجد. لا يُحفظ أي تصحيح قبل مراجعتك وموافقتك. الوصول مخصص للموظفين المخولين.";
  const html = (await asset.text())
    .replaceAll("{{sectorKey}}", sector.key)
    .replaceAll("{{sectorTitle}}", sector.title)
    .replaceAll("{{otherSectorPath}}", otherSector.pagePath)
    .replaceAll("{{otherSectorTitle}}", otherSector.title)
    .replaceAll("{{allDirectoryLink}}", allDirectoryLink)
    .replaceAll("{{directoryDescription}}", directoryDescription);
  return privateResponse(html, 200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    "Vary": "Cookie"
  });
}

async function serveStaffAsset(request, env, url) {
  if (request.method !== "GET") {
    return privateResponse("Method not allowed.", 405, { "Allow": "GET" });
  }
  if (!authIsConfigured(request, env)) return loginConfigurationError();
  if (!await authenticatedEmail(request, env)) {
    return privateResponse("Sign-in is required.", 401);
  }
  const asset = await env.ASSETS?.fetch(new Request(url));
  if (!asset?.ok) {
    return privateResponse("Not found.", 404);
  }
  return privateResponse(asset.body, 200, {
    "Content-Type": url.pathname.endsWith(".css")
      ? "text/css; charset=utf-8"
      : url.pathname.endsWith(".jpg")
        ? "image/jpeg"
        : "text/javascript; charset=utf-8",
    "Vary": "Cookie"
  });
}

async function fetchStaffSectorRecords(sector, env) {
  const headers = { "Accept": "text/csv" };
  if (env.KOBO_TOKEN) headers.Authorization = `Token ${env.KOBO_TOKEN}`;

  let upstream;
  try {
    upstream = await fetch(sector.exportUrl, {
      method: "GET",
      headers,
      redirect: "follow"
    });
  } catch (error) {
    console.error("Could not reach KoboToolbox for the staff directory.", sector.key, error);
    return { failure: privateJson({ error: "Could not reach KoboToolbox." }, 502) };
  }
  if (!upstream.ok) {
    console.error("KoboToolbox returned HTTP", upstream.status, "for the staff directory.", sector.key);
    return { failure: privateJson({ error: `KoboToolbox returned HTTP ${upstream.status}.` }, 502) };
  }

  const contentType = upstream.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("csv") &&
      !contentType.toLowerCase().includes("text/plain") &&
      !contentType.toLowerCase().includes("octet-stream")) {
    return { failure: privateJson({ error: "KoboToolbox did not return a CSV response." }, 502) };
  }

  try {
    const sourceRows = parseCsv(await upstream.text());
    const detection = normalizeLegacyBirthDateRows(sourceRows);
    const columnCount = sourceRows.reduce((count, row) => Math.max(count, row.length), 0);
    const headersInExport = Array.from({ length: columnCount }, (_, index) =>
      (sourceRows[0][index] || "").trim() || `حقل ${index + 1}`
    );
    const records = sourceRows.slice(1).map(row =>
      Array.from({ length: columnCount }, (_, index) => row[index] || "")
    );

    return {
      data: {
        headers: headersInExport,
        records,
        correctedRows: detection.correctedRows,
        correctionCandidates: detection.correctionCandidates
      }
    };
  } catch (error) {
    console.error("Could not parse the KoboToolbox staff export.", sector.key, error);
    return { failure: privateJson({ error: "Could not parse the KoboToolbox export." }, 502) };
  }
}

async function serveStaffRecords(request, env, sector) {
  if (request.method !== "GET") {
    return privateJson({ error: "Method not allowed." }, 405);
  }
  if (!authIsConfigured(request, env)) {
    return privateJson({ error: "Staff sign-in is not configured." }, 503);
  }
  if (!await authenticatedEmail(request, env)) {
    return privateJson({ error: "Sign-in is required." }, 401);
  }

  const result = await fetchStaffSectorRecords(sector, env);
  if (result.failure) return result.failure;
  return privateJson(result.data, 200);
}

async function serveAllStaffRecords(request, env) {
  if (request.method !== "GET") {
    return privateJson({ error: "Method not allowed." }, 405);
  }
  if (!authIsConfigured(request, env)) {
    return privateJson({ error: "Staff sign-in is not configured." }, 503);
  }
  if (!await authenticatedEmail(request, env)) {
    return privateJson({ error: "Sign-in is required." }, 401);
  }

  const sectorResults = await Promise.all(STAFF_SECTOR_LIST.map(async sector => ({
    sector,
    result: await fetchStaffSectorRecords(sector, env)
  })));
  const failedResult = sectorResults.find(({ result }) => result.failure);
  if (failedResult) return failedResult.result.failure;

  const sourceHeader = "مصدر السجل";
  const headers = [sourceHeader];
  const headerIndexes = new Map([[normalizeValue(sourceHeader), 0]]);
  for (const { result } of sectorResults) {
    for (const header of result.data.headers) {
      const key = normalizeValue(header);
      if (key && !headerIndexes.has(key)) {
        headerIndexes.set(key, headers.length);
        headers.push(header);
      }
    }
  }

  const records = [];
  for (const { sector, result } of sectorResults) {
    const indexes = result.data.headers.map(header => headerIndexes.get(normalizeValue(header)));
    for (const record of result.data.records) {
      const mergedRecord = Array(headers.length).fill("");
      indexes.forEach((index, sourceIndex) => {
        if (index !== undefined) mergedRecord[index] = record[sourceIndex] || "";
      });
      mergedRecord[0] = sector.title;
      records.push(mergedRecord);
    }
  }

  return privateJson({
    headers,
    records,
    correctedRows: 0,
    correctionCandidates: []
  }, 200);
}

function labelValues(label) {
  if (typeof label === "string") return [label];
  if (Array.isArray(label)) return label.flatMap(labelValues);
  if (label && typeof label === "object") {
    return Object.values(label).flatMap(labelValues);
  }
  return [];
}

function surveyQuestionName(question) {
  return String(question.name || question.$autoname || "");
}

function surveyQuestionLabels(question) {
  return Object.entries(question)
    .filter(([key]) => key === "label" || key.startsWith("label::"))
    .flatMap(([, value]) => labelValues(value));
}

function flattenSurveyFields(survey) {
  const fields = [];
  const groups = [];
  const excludedTypes = new Set([
    "note", "calculate", "acknowledge", "start", "end", "today", "deviceid",
    "username", "phonenumber", "audit"
  ]);
  for (const question of survey) {
    const type = String(question.type || "").split(" ")[0].toLowerCase();
    if (type === "begin_group" || type === "begin_repeat") {
      groups.push({ name: surveyQuestionName(question), isRepeat: type === "begin_repeat" });
      continue;
    }
    if (type === "end_group" || type === "end_repeat") {
      groups.pop();
      continue;
    }
    const name = surveyQuestionName(question);
    if (!name || excludedTypes.has(type)) continue;
    fields.push({
      key: [...groups.map(group => group.name), name].filter(Boolean).join("/"),
      type,
      labels: surveyQuestionLabels(question),
      inRepeat: groups.some(group => group.isRepeat)
    });
  }
  return fields;
}

function findSurveyFieldIndex(fields, aliases) {
  const normalizedAliases = aliases.map(normalizeValue);
  return fields.findIndex(field => field.labels.some(label => {
    const normalizedLabel = normalizeValue(label);
    return normalizedAliases.some(alias =>
      normalizedLabel === alias ||
      normalizedLabel.endsWith("/" + alias) ||
      normalizedLabel.endsWith("." + alias)
    );
  }));
}

async function correctionPlan(record, survey) {
  const fields = flattenSurveyFields(survey);
  const birthDateIndex = findSurveyFieldIndex(fields, ["تاريخ الميلاد"]);
  const alternateDateIndex = findSurveyFieldIndex(fields, [
    "تاريخ الميلاد البديل اذا لم ينجح السابق",
    "تاريخ الميلاد البديل إذا لم ينجح السابق"
  ]);
  const phoneIndex = findSurveyFieldIndex(fields, ["رقم الهاتف"]);
  const residenceIndex = findSurveyFieldIndex(fields, ["وضع الإقامة", "وضع الاقامة"]);
  const houseNumberIndex = findSurveyFieldIndex(fields, ["رقم المنزل"]);

  if (birthDateIndex < 0 ||
      alternateDateIndex !== birthDateIndex + 1 ||
      phoneIndex !== alternateDateIndex + 1 ||
      residenceIndex !== phoneIndex + 1 ||
      houseNumberIndex !== residenceIndex + 1) {
    return { error: "تعذر التحقق من ترتيب الحقول في نموذج Kobo؛ لم يتم إجراء أي تغيير." };
  }

  const birthDateField = fields[birthDateIndex];
  const alternateDateField = fields[alternateDateIndex];
  const phoneField = fields[phoneIndex];
  const residenceField = fields[residenceIndex];
  const houseNumberField = fields[houseNumberIndex];
  if (!validIsoDate(String(record[birthDateField.key] || "")) ||
      !looksLikePhoneNumber(String(record[alternateDateField.key] || "")) ||
      !looksLikeResidenceValue(String(record[phoneField.key] || "")) ||
      !looksLikeHouseNumber(String(record[residenceField.key] || ""))) {
    return { error: "لم يظهر في سجل Kobo نمط الإزاحة المطلوب؛ لم يتم إجراء أي تغيير." };
  }

  const affectedFields = fields.slice(alternateDateIndex);
  const unsupportedTypes = new Set([
    "geopoint", "image", "audio", "video", "file", "signature", "rank"
  ]);
  if (affectedFields.some(field =>
        field.inRepeat || unsupportedTypes.has(field.type)
      ) ||
      new Set(affectedFields.map(field => field.key)).size !== affectedFields.length) {
    return { error: "يحتوي النموذج على حقل معقد أو متكرر بعد تاريخ الميلاد البديل؛ يلزم تصحيح يدوي." };
  }
  const lastFieldValue = record[affectedFields[affectedFields.length - 1].key];
  if (lastFieldValue !== undefined && lastFieldValue !== null && lastFieldValue !== "") {
    return { error: "آخر حقل في السجل يحتوي على قيمة؛ لا يمكن إزاحة الحقول بأمان دون فقدانها." };
  }

  const patch = {};
  const changes = affectedFields.map((field, index) => {
    const oldValue = record[field.key];
    const newValue = index === 0 ? "" : record[affectedFields[index - 1].key];
    if (newValue !== undefined && newValue !== null &&
        !["string", "number", "boolean"].includes(typeof newValue)) {
      return null;
    }
    const normalizedNewValue = newValue === undefined || newValue === null
      ? ""
      : String(newValue);
    patch[field.key] = normalizedNewValue;
    return {
      label: field.labels[0] || field.key,
      before: oldValue === undefined || oldValue === null
        ? ""
        : ["string", "number", "boolean"].includes(typeof oldValue)
          ? String(oldValue)
          : JSON.stringify(oldValue),
      after: normalizedNewValue
    };
  });
  if (changes.some(change => change === null)) {
    return { error: "يوجد حقل غير نصي ضمن القيم المزاحة؛ يلزم تصحيح يدوي." };
  }

  const preview = fields.map((field, index) => {
    const oldValue = record[field.key];
    const newValue = index < alternateDateIndex
      ? oldValue
      : index === alternateDateIndex
        ? ""
        : record[fields[index - 1].key];
    const displayValue = value => value === undefined || value === null
      ? ""
      : ["string", "number", "boolean"].includes(typeof value)
        ? String(value)
        : JSON.stringify(value);
    return {
      label: field.labels[0] || field.key,
      before: displayValue(oldValue),
      after: displayValue(newValue)
    };
  });
  const snapshot = JSON.stringify({
    id: record._id,
    fields: fields.map(field => [field.key, record[field.key] ?? null]),
    patch
  });
  const fingerprint = base64UrlEncode(new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(snapshot))
  ));
  return { preview, patch, fingerprint };
}

function isSameOriginJsonPost(request) {
  return request.method === "POST" &&
    request.headers.get("Origin") === new URL(request.url).origin &&
    (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase() ===
      "application/json";
}

async function readJsonBody(request) {
  const text = await request.text();
  if (text.length > 4096) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function fetchKoboJson(url, env) {
  const response = await fetch(url, {
    headers: {
      "Accept": "application/json",
      "Authorization": `Token ${env.KOBO_TOKEN}`
    },
    redirect: "follow"
  });
  if (!response.ok) {
    throw new Error(`KoboToolbox returned HTTP ${response.status}.`);
  }
  return response.json();
}

async function getCorrectionContext(submissionId, env, sector) {
  const base = `https://kf.kobotoolbox.org/api/v2/assets/${sector.assetUid}`;
  const [record, content] = await Promise.all([
    fetchKoboJson(`${base}/data/${submissionId}/?format=json`, env),
    fetchKoboJson(`${base}/content/?format=json`, env)
  ]);
  if (!record || Number(record._id) !== submissionId ||
      !content || !content.data || !Array.isArray(content.data.survey)) {
    throw new Error("KoboToolbox returned an invalid submission or form schema.");
  }
  const plan = await correctionPlan(record, content.data.survey);
  return { record, plan };
}

async function signCorrectionReview(claims, env) {
  const payload = base64UrlEncode(encoder.encode(JSON.stringify(claims)));
  const key = await importHmacKey(env.SESSION_SECRET, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
  return `${payload}.${base64UrlEncode(signature)}`;
}

async function verifyCorrectionReview(token, env) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  try {
    const key = await importHmacKey(env.SESSION_SECRET, ["verify"]);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlDecode(parts[1]),
      encoder.encode(parts[0])
    );
    if (!valid) return null;
    const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    if (!Number.isSafeInteger(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

async function authorizeCorrectionRequest(request, env) {
  if (!isSameOriginJsonPost(request)) {
    return { response: privateJson({ error: "يُسمح بطلبات التعديل من الصفحة نفسها فقط." }, 403) };
  }
  if (!authIsConfigured(request, env)) {
    return { response: privateJson({ error: "تسجيل دخول الموظفين غير مُهيأ." }, 503) };
  }
  const email = await authenticatedEmail(request, env);
  if (!email) return { response: privateJson({ error: "يلزم تسجيل الدخول." }, 401) };
  if (!env.KOBO_TOKEN) {
    return { response: privateJson({ error: "رمز Kobo غير مُهيأ على الخادم." }, 503) };
  }
  const body = await readJsonBody(request);
  if (!body || !Number.isSafeInteger(Number(body.submissionId)) ||
      Number(body.submissionId) <= 0) {
    return { response: privateJson({ error: "معرّف السجل غير صالح." }, 400) };
  }
  return { email, submissionId: Number(body.submissionId), body };
}

async function serveCorrectionPreview(request, env, sector) {
  if (request.method !== "POST") {
    return privateJson({ error: "Method not allowed." }, 405);
  }
  const authorization = await authorizeCorrectionRequest(request, env);
  if (authorization.response) return authorization.response;

  try {
    const { record, plan } = await getCorrectionContext(authorization.submissionId, env, sector);
    if (plan.error) return privateJson({ error: plan.error }, 409);
    const reviewToken = await signCorrectionReview({
      submissionId: authorization.submissionId,
      email: authorization.email,
      fingerprint: plan.fingerprint,
      exp: Math.floor(Date.now() / 1000) + CORRECTION_REVIEW_TTL
    }, env);
    return privateJson({
      submissionId: record._id,
      preview: plan.preview,
      reviewToken
    }, 200);
  } catch (error) {
    console.error("Could not prepare a Kobo correction preview.", error);
    return privateJson({ error: "تعذر قراءة سجل Kobo للتحقق من التصحيح." }, 502);
  }
}

async function serveCorrectionApply(request, env, sector) {
  if (request.method !== "POST") {
    return privateJson({ error: "Method not allowed." }, 405);
  }
  const authorization = await authorizeCorrectionRequest(request, env);
  if (authorization.response) return authorization.response;
  if (authorization.body.confirmation !== true) {
    return privateJson({ error: "يلزم تأكيد مراجعة التغييرات قبل الحفظ." }, 400);
  }

  const claims = await verifyCorrectionReview(authorization.body.reviewToken, env);
  if (!claims ||
      claims.submissionId !== authorization.submissionId ||
      claims.email !== authorization.email) {
    return privateJson({ error: "انتهت صلاحية المعاينة أو لم تعد صالحة؛ أعد مراجعة السجل." }, 409);
  }

  try {
    const { record, plan } = await getCorrectionContext(authorization.submissionId, env, sector);
    if (plan.error || plan.fingerprint !== claims.fingerprint) {
      return privateJson({
        error: plan.error || "تغير السجل منذ المعاينة؛ أعد مراجعة القيم قبل الحفظ."
      }, 409);
    }

    const updateResponse = await fetch(
      `https://kf.kobotoolbox.org/api/v2/assets/${sector.assetUid}/data/bulk/`,
      {
        method: "PATCH",
        headers: {
          "Accept": "application/json",
          "Authorization": `Token ${env.KOBO_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          payload: {
            submission_ids: [authorization.submissionId],
            data: plan.patch
          }
        }),
        redirect: "follow"
      }
    );
    if (!updateResponse.ok) {
      console.error("KoboToolbox rejected a reviewed correction. HTTP", updateResponse.status);
      return privateJson({ error: `رفض Kobo حفظ التصحيح (HTTP ${updateResponse.status}).` }, 502);
    }

    const verification = await fetchKoboJson(
      `https://kf.kobotoolbox.org/api/v2/assets/${sector.assetUid}/data/${authorization.submissionId}/?format=json`,
      env
    );
    const verified = Object.entries(plan.patch).every(([field, value]) =>
      String(verification[field] ?? "") === value
    );
    if (!verified) {
      console.error("Kobo correction verification did not match.", authorization.submissionId);
      return privateJson({
        error: "أرسل Kobo التعديل لكن تعذر التحقق من كل القيم؛ راجع السجل قبل إعادة المحاولة.",
        writeSubmitted: true
      }, 502);
    }

    console.info("Reviewed Kobo correction applied.", JSON.stringify({
      email: authorization.email,
      submissionId: authorization.submissionId,
      changedFields: Object.keys(plan.patch).length,
      timestamp: new Date().toISOString()
    }));
    return privateJson({
      success: true,
      submissionId: record._id,
      changedFields: Object.keys(plan.patch).length
    }, 200);
  } catch (error) {
    console.error("Could not apply a reviewed Kobo correction.", error);
    return privateJson({ error: "تعذر إكمال التصحيح؛ تحقق من حالة السجل في Kobo قبل إعادة المحاولة." }, 502);
  }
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
    const pageSector = STAFF_SECTORS_BY_PAGE_PATH.get(url.pathname);
    if (pageSector) return serveStaffPage(request, env, pageSector);
    if (STAFF_ASSET_PATHS.has(url.pathname)) return serveStaffAsset(request, env, url);
    if (url.pathname === STAFF_ALL_RECORDS_PATH) return serveAllStaffRecords(request, env);
    const recordsSector = STAFF_SECTORS_BY_RECORDS_PATH.get(url.pathname);
    if (recordsSector) return serveStaffRecords(request, env, recordsSector);
    const previewSector = STAFF_SECTORS_BY_PREVIEW_PATH.get(url.pathname);
    if (previewSector) return serveCorrectionPreview(request, env, previewSector);
    const applySector = STAFF_SECTORS_BY_APPLY_PATH.get(url.pathname);
    if (applySector) return serveCorrectionApply(request, env, applySector);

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
