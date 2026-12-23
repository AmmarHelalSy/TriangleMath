import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { test } from "node:test";

const pageUrl = new URL("../public/staff-directory.html", import.meta.url);
const html = await readFile(pageUrl, "utf8");
const assets = new URL("../public/staff/assets/", import.meta.url);
// Die ES-Module werden für das Test-DOM in Abhängigkeitsreihenfolge zu einem Skript verbunden.
const pageScript = (await Promise.all(
  ["utils", "api", "table", "records", "corrections", "main"]
    .map(name => readFile(new URL(`js/${name}.js`, assets), "utf8"))
)).join("\n").replace(/^import .*$/gm, "").replace(/^export /gm, "");
const martyrHtml = await readFile(
  new URL("../../TriangleMath/martyrApp.html", import.meta.url),
  "utf8"
);

class FakeElement {
  constructor() {
    this.children = [];
    this.listeners = {};
    this.dataset = {};
    this.value = "";
    this.textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
  }

  addEventListener(eventName, listener) {
    this.listeners[eventName] = listener;
  }

  appendChild(child) {
    if (child.isFragment) {
      this.children.push(...child.children);
    } else {
      this.children.push(child);
    }
    return child;
  }

  add(child) {
    this.appendChild(child);
  }

  replaceChildren(...children) {
    this.children = [];
    children.forEach(child => this.appendChild(child));
  }

  showModal() {}
}

function createPage(data, previewData, sector = "north-west") {
  const elements = new Map();
  const ids = [
    "search",
    "firstNameFilter",
    "lastNameFilter",
    "fatherNameFilter",
    "grandfatherNameFilter",
    "sectorFilter",
    "pageSize",
    "message",
    "results",
    "headings",
    "records",
    "count",
    "pageInfo",
    "paginationStatus",
    "previous",
    "next",
    "reload",
    "correctionCandidates",
    "correctionCandidateHeadings",
    "correctionCandidateRecords",
    "correctionDialog",
    "correctionTitle",
    "correctionStatus",
    "correctionDiff",
    "correctionConfirmationLabel",
    "correctionConfirmation",
    "applyCorrection"
  ];
  ids.forEach(id => elements.set(id, new FakeElement()));
  elements.get("pageSize").value = "25";

  const document = {
    body: { dataset: { sector } },
    getElementById: id => elements.get(id),
    createElement: () => new FakeElement(),
    createDocumentFragment: () => Object.assign(new FakeElement(), { isFragment: true })
  };
  class FakeOption extends FakeElement {
    constructor(label, value) {
      super();
      this.textContent = label;
      this.value = value;
    }
  }
  const context = {
    document,
    Option: FakeOption,
    fetch: async (url, init) => {
      elements.fetchRequests.push({ url, init });
      const apiBase = `/staff/api/${sector}`;
      const responseData = url === `${apiBase}/corrections/preview`
        ? previewData
        : data;
      return {
        status: 200,
        ok: true,
        headers: { get: () => "application/json; charset=utf-8" },
        json: async () => responseData
      };
    },
    window: { location: { assign: () => assert.fail("Unexpected sign-in redirect.") } },
    console: { error: (...args) => assert.fail(args.join(" ")) }
  };
  elements.fetchRequests = [];

  new vm.Script(pageScript).runInNewContext(context);
  return elements;
}

function visibleNames(elements) {
  return elements.get("records").children.map(row => row.children[0].textContent);
}

test("north-west directory filters by name fields and sector, and sorts Arabic names", async () => {
  const elements = createPage({
    headers: ["الاسم", "الكنية", "اسم الأب", "اسم الجد", "القطاع", "ملاحظات"],
    records: [
      ["زاهر", "الأسد", "علي", "خالد", "القطاع الغربي", "ملاحظة"],
      ["أحمد", "العزو", "محمد", "علي", "الخالدية", "ملاحظة"],
      ["فاطمة", "العزو", "عبد السلام", "زيد", "الخالدية", "ملاحظة"],
      ["أحمد", "العزو", "عبد السلام", "زيد", "القطاع الغربي", "ملاحظة"]
    ],
    correctedRows: 0,
    correctionCandidates: []
  });
  await new Promise(resolve => setImmediate(resolve));

  assert.deepEqual(visibleNames(elements), ["أحمد", "أحمد", "زاهر", "فاطمة"]);
  assert.deepEqual(
    elements.get("sectorFilter").children.map(option => option.value),
    ["", "الخالدية", "القطاع الغربي"]
  );

  elements.get("firstNameFilter").value = "أحمد";
  elements.get("firstNameFilter").listeners.input();
  elements.get("lastNameFilter").value = "العزو";
  elements.get("lastNameFilter").listeners.input();
  elements.get("fatherNameFilter").value = "عبد السلام";
  elements.get("fatherNameFilter").listeners.input();
  elements.get("grandfatherNameFilter").value = "زيد";
  elements.get("grandfatherNameFilter").listeners.input();
  elements.get("sectorFilter").value = "القطاع الغربي";
  elements.get("sectorFilter").listeners.change();

  assert.deepEqual(visibleNames(elements), ["أحمد"]);
});

test("all-sectors directory sorts persons and filters by their source sector", async () => {
  const elements = createPage({
    headers: ["الاسم", "الكنية", "اسم الأب", "اسم الجد", "القطاع", "مصدر السجل"],
    records: [
      ["زاهر", "الأسد", "علي", "خالد", "داخلي", "القطاع الشرقي"],
      ["أحمد", "العزو", "محمد", "علي", "داخلي", "القطاع الغربي"],
      ["فاطمة", "العزو", "عبد السلام", "زيد", "داخلي", "القطاع الشرقي"]
    ],
    correctedRows: 0,
    correctionCandidates: []
  }, undefined, "all");
  await new Promise(resolve => setImmediate(resolve));

  assert.deepEqual(visibleNames(elements), ["أحمد", "زاهر", "فاطمة"]);
  assert.deepEqual(
    elements.get("sectorFilter").children.map(option => option.value),
    ["", "القطاع الشرقي", "القطاع الغربي"]
  );

  elements.get("sectorFilter").value = "القطاع الشرقي";
  elements.get("sectorFilter").listeners.change();
  assert.deepEqual(visibleNames(elements), ["زاهر", "فاطمة"]);
});

test("correction preview shows the full before-and-after record and waits for approval", async () => {
  const elements = createPage({
    headers: ["_id", "الاسم"],
    records: [["123", "أحمد"]],
    correctedRows: 1,
    correctionCandidates: [{
      submissionId: "123",
      sourceRecord: ["123", "أحمد"]
    }]
  }, {
    submissionId: 123,
    reviewToken: "signed-preview",
    preview: [
      { label: "الاسم", before: "أحمد", after: "أحمد" },
      { label: "تاريخ الميلاد البديل", before: "0957881240", after: "" },
      { label: "رقم الهاتف", before: "_", after: "0957881240" }
    ]
  });
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(elements.get("correctionCandidates").hidden, false);
  const rawCandidateRow = elements.get("correctionCandidateRecords").children[0];
  assert.deepEqual(rawCandidateRow.children.slice(0, 2).map(cell => cell.textContent), [
    "123",
    "أحمد"
  ]);
  const reviewButton = rawCandidateRow.children[2].children[0];
  await reviewButton.listeners.click();

  const previewRows = elements.get("correctionDiff").children[0].children[1].children;
  assert.deepEqual(previewRows.map(row => row.children.map(cell => cell.textContent)), [
    ["الاسم", "أحمد", "أحمد"],
    ["تاريخ الميلاد البديل", "0957881240", ""],
    ["رقم الهاتف", "_", "0957881240"]
  ]);
  assert.equal(elements.get("correctionTitle").textContent, "مراجعة تصحيح سجل Kobo 123");
  assert.equal(elements.get("correctionConfirmationLabel").hidden, false);
  assert.equal(elements.get("applyCorrection").disabled, true);
  assert.equal(elements.fetchRequests.length, 2);
  assert.equal(elements.fetchRequests[1].url, "/staff/api/north-west/corrections/preview");
});

test("east staff directory uses its own records and correction endpoints", async () => {
  const elements = createPage({
    headers: ["_id", "الاسم"],
    records: [["123", "مها"]],
    correctedRows: 1,
    correctionCandidates: [{
      submissionId: "123",
      sourceRecord: ["123", "مها"]
    }]
  }, {
    submissionId: 123,
    reviewToken: "east-preview",
    preview: [{ label: "الاسم", before: "مها", after: "مها" }]
  }, "east");
  await new Promise(resolve => setImmediate(resolve));

  assert.equal(elements.fetchRequests[0].url, "/staff/api/east/records");
  const reviewButton = elements.get("correctionCandidateRecords").children[0].children[2].children[0];
  await reviewButton.listeners.click();
  assert.equal(elements.fetchRequests[1].url, "/staff/api/east/corrections/preview");
});

test("every additional staff sector selects its own records endpoint", async () => {
  const sectors = [
    "middle-west",
    "south-west",
    "gasbiyah",
    "khaldyah",
    "diffah",
    "hbub-alrih",
    "jasmyah",
    "jludiya",
    "aboudiyah",
    "aminiyah"
  ];
  for (const sector of sectors) {
    const elements = createPage({
      headers: ["_id", "الاسم"],
      records: [["123", "مها"]],
      correctedRows: 0,
      correctionCandidates: []
    }, null, sector);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(
      elements.fetchRequests[0].url,
      `/staff/api/${sector}/records`,
      sector
    );
    assert.equal(elements.get("results").hidden, false, sector);
  }
});

test("small-screen CSS keeps each result as one horizontally scrollable table row", async () => {
  const style = await readFile(new URL("css/responsive.css", assets), "utf8");
  assert.match(style, /@media\s*\(max-width:\s*700px\)[\s\S]*?\.table-wrap\s*\{[^}]*overflow:\s*auto/);
  assert.doesNotMatch(style, /tbody\s+tr\s*\{[^}]*display:\s*block/);
  assert.doesNotMatch(style, /td\s*\{[^}]*display:\s*grid/);

  const martyrStyle = martyrHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.match(martyrStyle, /\.table-wrap\s*\{[^}]*max-height:\s*72vh;\s*overflow:\s*auto/);
  assert.doesNotMatch(martyrStyle, /tbody\s+tr\s*\{[^}]*display:\s*block/);
  assert.doesNotMatch(martyrStyle, /tbody\s+tr\s+td\s*\{[^}]*display:\s*grid/);
});
