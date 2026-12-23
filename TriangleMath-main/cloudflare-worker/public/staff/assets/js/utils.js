export const numberFormatter = new Intl.NumberFormat("ar");
export const collator = new Intl.Collator("ar", { sensitivity: "base", numeric: true });

export function normalize(value) {
    return String(value)
        .toLocaleLowerCase("ar")
        .normalize("NFKC")
        .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
        .trim();
}

export const isStringArray = value =>
    Array.isArray(value) && value.every(item => typeof item === "string");

export const byId = id => document.getElementById(id);
