import { getRecords } from "./api.js";
import { validateData, findFields, filterRecords } from "./records.js";
import { createHeading, createRecordRow } from "./table.js";
import { openCorrectionReview, initCorrections } from "./corrections.js";
import { numberFormatter, collator, byId } from "./utils.js";

const searchInput = byId("search");
const nameInputs = {
    firstName: byId("firstNameFilter"),
    lastName: byId("lastNameFilter"),
    fatherName: byId("fatherNameFilter"),
    grandfatherName: byId("grandfatherNameFilter")
};
const sectorFilter = byId("sectorFilter");
const pageSizeSelect = byId("pageSize");
const message = byId("message");
const results = byId("results");
const previousButton = byId("previous");
const nextButton = byId("next");
const reloadButton = byId("reload");
let data = { headers: [], records: [], correctedRows: 0, correctionCandidates: [] };
let fields = {};
let page = 1;

function render() {
    const matched = filterRecords(data.records, fields, {
        query: searchInput.value,
        sector: sectorFilter.value,
        names: Object.fromEntries(Object.entries(nameInputs).map(([key, input]) => [key, input.value]))
    });
    const pageSize = Number(pageSizeSelect.value);
    const pageCount = Math.max(1, Math.ceil(matched.length / pageSize));
    page = Math.min(page, pageCount);
    const visible = matched.slice((page - 1) * pageSize, page * pageSize);

    byId("headings").replaceChildren(...data.headers.map(createHeading));
    byId("records").replaceChildren(...visible.map(record => createRecordRow(data.headers, record)));

    byId("count").textContent = "عرض " + numberFormatter.format(visible.length) +
        " من " + numberFormatter.format(matched.length) + " سجلًا (الإجمالي " +
        numberFormatter.format(data.records.length) + ")." +
        (data.correctedRows > 0
            ? " تم اكتشاف " + numberFormatter.format(data.correctedRows) +
                " سجلًا مزاحًا. لم يتم تعديلها؛ استخدم قسم المراجعة قبل أي تصحيح."
            : "");
    byId("pageInfo").textContent = "الصفحة " + numberFormatter.format(page) +
        " من " + numberFormatter.format(pageCount);
    byId("paginationStatus").textContent = "";
    previousButton.disabled = page <= 1;
    nextButton.disabled = page >= pageCount;
    message.hidden = matched.length > 0;
    if (matched.length === 0) message.textContent = "لا توجد سجلات مطابقة.";
}

function renderCandidates() {
    const section = byId("correctionCandidates");
    const headingRow = byId("correctionCandidateHeadings");
    const body = byId("correctionCandidateRecords");
    headingRow.replaceChildren();
    body.replaceChildren();
    section.hidden = data.correctionCandidates.length === 0;
    if (section.hidden) return;

    headingRow.replaceChildren(...data.headers.map(createHeading), createHeading("مراجعة التصحيح"));
    body.replaceChildren(...data.correctionCandidates.map(candidate => {
        const row = createRecordRow(data.headers, candidate.sourceRecord);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "مراجعة";
        button.addEventListener("click", () => openCorrectionReview(candidate.submissionId, button));
        const actionCell = document.createElement("td");
        actionCell.appendChild(button);
        row.appendChild(actionCell);
        return row;
    }));
}

async function loadRecords() {
    reloadButton.disabled = true;
    [searchInput, ...Object.values(nameInputs), sectorFilter, pageSizeSelect]
        .forEach(control => { control.disabled = true; });
    message.className = "message";
    message.textContent = "جارٍ تحميل السجلات…";
    message.hidden = false;
    results.hidden = true;
    try {
        const response = await getRecords();
        if (!response) return;
        if (!response.ok) throw new Error("HTTP " + response.status);
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
            throw new Error("استجابة الخادم ليست JSON.");
        }
        const received = await response.json();
        validateData(received);
        data = received;
        fields = findFields(data.headers);

        sectorFilter.replaceChildren(new Option("كل القطاعات", ""));
        if (fields.sector >= 0) {
            Array.from(new Set(data.records.map(record => record[fields.sector] || "").filter(Boolean)))
                .sort(collator.compare)
                .forEach(sector => sectorFilter.add(new Option(sector, sector)));
        }

        searchInput.disabled = false;
        Object.entries(nameInputs).forEach(([key, input]) => { input.disabled = fields[key] < 0; });
        sectorFilter.disabled = fields.sector < 0;
        pageSizeSelect.disabled = false;
        results.hidden = false;
        renderCandidates();
        page = 1;
        render();
    } catch (error) {
        console.error("Could not load the north-west staff directory:", error);
        message.className = "message error";
        message.textContent = "تعذّر تحميل السجلات. تحقّق من إعداد KoboToolbox ثم أعد المحاولة.";
    } finally {
        reloadButton.disabled = false;
    }
}

function resetAndRender() {
    page = 1;
    render();
}

[searchInput, ...Object.values(nameInputs)]
    .forEach(input => input.addEventListener("input", resetAndRender));
sectorFilter.addEventListener("change", resetAndRender);
pageSizeSelect.addEventListener("change", resetAndRender);
previousButton.addEventListener("click", () => { page--; render(); });
nextButton.addEventListener("click", () => { page++; render(); });
reloadButton.addEventListener("click", loadRecords);
initCorrections(loadRecords);
loadRecords();
