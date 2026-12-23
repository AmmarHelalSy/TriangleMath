const API_BASES = new Map([
    ["north-west", "/staff/api/north-west"],
    ["east", "/staff/api/east"],
    ["all", "/staff/api/all"],
    ["middle-west", "/staff/api/middle-west"],
    ["south-west", "/staff/api/south-west"],
    ["gasbiyah", "/staff/api/gasbiyah"],
    ["khaldyah", "/staff/api/khaldyah"],
    ["diffah", "/staff/api/diffah"],
    ["hbub-alrih", "/staff/api/hbub-alrih"],
    ["jasmyah", "/staff/api/jasmyah"],
    ["jludiya", "/staff/api/jludiya"],
    ["aboudiyah", "/staff/api/aboudiyah"],
    ["aminiyah", "/staff/api/aminiyah"]
]);
const API_BASE = API_BASES.get(document.body.dataset.sector);
if (!API_BASE) throw new Error("The staff directory sector is not configured.");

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
        window.location.assign(
            "/auth/login?next=" + encodeURIComponent(window.location.pathname)
        );
        return null;
    }
    return response;
}

export const getRecords = () => request(`${API_BASE}/records`);
export const previewCorrection = body => request(`${API_BASE}/corrections/preview`, body);
export const saveCorrection = body => request(`${API_BASE}/corrections/apply`, body);
