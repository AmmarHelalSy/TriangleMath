const API_URL = "/staff/api/north-west/records";
const PREVIEW_URL = "/staff/api/north-west/corrections/preview";
const APPLY_URL = "/staff/api/north-west/corrections/apply";

// Liefert null, wenn zur Anmeldung umgeleitet wird (HTTP 401).
async function request(url, body) {
    const options = {
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Accept": "application/json" }
    };
    if (body) {
        options.method = "POST";
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    if (response.status === 401) {
        window.location.assign("/auth/login");
        return null;
    }
    return response;
}

export const getRecords = () => request(API_URL);
export const previewCorrection = body => request(PREVIEW_URL, body);
export const saveCorrection = body => request(APPLY_URL, body);
