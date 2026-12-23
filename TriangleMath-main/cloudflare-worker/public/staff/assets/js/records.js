import { collator, normalize, isStringArray } from "./utils.js";

export function validateData(data) {
    if (!isStringArray(data.headers) ||
        !Array.isArray(data.records) ||
        !data.records.every(isStringArray) ||
        !Number.isSafeInteger(data.correctedRows) ||
        data.correctedRows < 0 ||
        !Array.isArray(data.correctionCandidates) ||
        !data.correctionCandidates.every(candidate =>
            candidate &&
            typeof candidate.submissionId === "string" &&
            /^\d+$/.test(candidate.submissionId) &&
            isStringArray(candidate.sourceRecord))) {
        throw new Error("بنية بيانات السجلات غير صالحة.");
    }
}

export function findFields(headers) {
    const normalized = headers.map(normalize);
    const find = aliases => {
        for (const alias of aliases.map(normalize)) {
            const index = normalized.findIndex(header =>
                header === alias ||
                header.endsWith("/" + alias) ||
                header.endsWith("." + alias));
            if (index >= 0) return index;
        }
        return -1;
    };
    return {
        fullName: find(["الاسم الكامل", "الاسم"]),
        firstName: find(["الاسم الأول", "الاسم"]),
        lastName: find(["الكنية", "اللقب"]),
        fatherName: find(["اسم الأب"]),
        grandfatherName: find(["اسم الجد"]),
        sector: find(["مصدر السجل", "القطاع"])
    };
}

// filters: { query, sector, names: { firstName, lastName, ... } }
export function filterRecords(records, fields, filters) {
    const query = normalize(filters.query);
    const names = Object.entries(filters.names)
        .map(([key, value]) => [fields[key], normalize(value)])
        .filter(([, value]) => value);
    const sortIndexes = [fields.fullName, fields.lastName, fields.fatherName, fields.grandfatherName]
        .filter((index, position, all) => index >= 0 && all.indexOf(index) === position);
    if (fields.fullName < 0 && fields.firstName >= 0) sortIndexes.unshift(fields.firstName);

    return records
        .filter(record => !query || normalize(record.join(" ")).includes(query))
        .filter(record => names.every(([index, value]) =>
            index >= 0 && normalize(record[index] || "").includes(value)))
        .filter(record => !filters.sector ||
            (fields.sector >= 0 && record[fields.sector] === filters.sector))
        .sort((left, right) => {
            for (const index of sortIndexes) {
                const result = collator.compare(left[index] || "", right[index] || "");
                if (result !== 0) return result;
            }
            return 0;
        });
}
