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
  const rows = parseCsv(csvText);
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

    const route = EXPORTS[new URL(request.url).pathname];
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
