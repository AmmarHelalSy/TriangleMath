import { previewCorrection, saveCorrection } from "./api.js";
import { createHeading, createCell } from "./table.js";
import { numberFormatter, byId } from "./utils.js";

const dialog = byId("correctionDialog");
const title = byId("correctionTitle");
const status = byId("correctionStatus");
const diff = byId("correctionDiff");
const confirmationLabel = byId("correctionConfirmationLabel");
const confirmation = byId("correctionConfirmation");
const applyButton = byId("applyCorrection");
let currentReview = null;

function setStatus(text, isError = false) {
    status.className = isError ? "message error" : "message";
    status.textContent = text;
}

function createDiffTable(changes) {
    const table = document.createElement("table");
    const head = document.createElement("thead");
    const headingRow = document.createElement("tr");
    ["الحقل", "القيمة الحالية في Kobo", "القيمة المقترحة"]
        .forEach(label => headingRow.appendChild(createHeading(label)));
    head.appendChild(headingRow);
    const body = document.createElement("tbody");
    changes.forEach(change => {
        const row = document.createElement("tr");
        if (change.before !== change.after) row.className = "changed";
        [change.label, change.before, change.after]
            .forEach(value => row.appendChild(createCell(value)));
        body.appendChild(row);
    });
    table.appendChild(head);
    table.appendChild(body);
    return table;
}

export async function openCorrectionReview(submissionId, button) {
    if (dialog.open) return;
    currentReview = null;
    title.textContent = "مراجعة تصحيح سجل Kobo " + submissionId;
    diff.replaceChildren();
    confirmation.checked = false;
    confirmationLabel.hidden = true;
    applyButton.hidden = true;
    applyButton.disabled = true;
    setStatus("جارٍ التحقق من القيم المخزنة في Kobo…");
    dialog.showModal();
    button.disabled = true;
    try {
        const response = await previewCorrection({ submissionId });
        if (!response) return;
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "تعذر إعداد المعاينة.");
        if (!Array.isArray(data.preview) ||
            !data.preview.every(change =>
                change &&
                typeof change.label === "string" &&
                typeof change.before === "string" &&
                typeof change.after === "string") ||
            typeof data.reviewToken !== "string") {
            throw new Error("استجابة معاينة التصحيح غير صالحة.");
        }
        currentReview = { submissionId, reviewToken: data.reviewToken };
        diff.appendChild(createDiffTable(data.preview));
        diff.hidden = false;
        setStatus("يعرض الجدول السجل كاملا قبل التصحيح وبعده. الحقول المتغيرة مظللة. لن يُكتب شيء إلى Kobo قبل تأكيدك أدناه.");
        confirmationLabel.hidden = false;
        applyButton.hidden = false;
    } catch (error) {
        console.error("Could not preview a Kobo correction:", error);
        setStatus(error.message, true);
    } finally {
        button.disabled = false;
    }
}

async function applyCorrection(onSaved) {
    if (!currentReview || !confirmation.checked) return;
    applyButton.disabled = true;
    setStatus("جارٍ حفظ التصحيح والتحقق منه في Kobo…");
    try {
        const response = await saveCorrection({ ...currentReview, confirmation: true });
        if (!response) return;
        const data = await response.json();
        if (!response.ok) {
            if (response.status === 409 || data.writeSubmitted === true) {
                currentReview = null;
                confirmationLabel.hidden = true;
                applyButton.hidden = true;
            }
            throw new Error(data.error || "تعذر حفظ التصحيح.");
        }
        setStatus("تم حفظ التصحيح والتحقق منه في Kobo. الحقول المعدلة: " +
            numberFormatter.format(data.changedFields) + ".");
        confirmationLabel.hidden = true;
        currentReview = null;
        await onSaved();
    } catch (error) {
        console.error("Could not apply a reviewed Kobo correction:", error);
        setStatus(error.message, true);
        applyButton.disabled = false;
    }
}

export function initCorrections(onSaved) {
    confirmation.addEventListener("change", () => {
        applyButton.disabled = !confirmation.checked;
    });
    applyButton.addEventListener("click", () => applyCorrection(onSaved));
}
