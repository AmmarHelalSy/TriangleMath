const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");

const ROOT = __dirname;
const DATA_URL =
    "https://kf.kobotoolbox.org/api/v2/assets/azBfuZjsc6h8ohA9VgnxsE/export-settings/esyb5CdRevsC3cmhhxAwC6q/data.csv";
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "127.0.0.1";
const MIME_TYPES = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".manifest": "application/manifest+json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml"
};

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
}

const server = http.createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end("Method not allowed.");
        return;
    }

    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch (error) {
        response.writeHead(400);
        response.end("Invalid request path.");
        return;
    }

    if (pathname === "/api/martyrs") {
        try {
            const upstream = await fetch(DATA_URL, {
                headers: { Accept: "text/csv" },
                cache: "no-store"
            });
            if (!upstream.ok) {
                console.error("Kobo API returned HTTP", upstream.status);
                response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
                response.end("The Kobo API returned an error.");
                return;
            }

            response.writeHead(200, {
                "Cache-Control": "no-store",
                "Content-Type": "text/csv; charset=utf-8"
            });
            response.end(Buffer.from(await upstream.arrayBuffer()));
        } catch (error) {
            console.error("Kobo API request failed:", error);
            response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
            response.end("Could not retrieve data from the Kobo API.");
        }
        return;
    }

    const requestedPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.resolve(ROOT, "." + requestedPath);
    const relativePath = path.relative(ROOT, filePath);
    if (
        relativePath === ".." ||
        relativePath.startsWith(".." + path.sep) ||
        path.isAbsolute(relativePath)
    ) {
        response.writeHead(403);
        response.end("Forbidden.");
        return;
    }

    fs.stat(filePath, (statError, stats) => {
        if (statError || !stats.isFile()) {
            response.writeHead(404);
            response.end("Not found.");
            return;
        }

        response.writeHead(200, {
            "Content-Length": stats.size,
            "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] ||
                "application/octet-stream"
        });
        if (request.method === "HEAD") {
            response.end();
            return;
        }

        const stream = fs.createReadStream(filePath);
        stream.on("error", error => {
            console.error("Could not read requested file:", error);
            if (!response.headersSent) response.writeHead(500);
            response.end("Could not read file.");
        });
        stream.pipe(response);
    });
});

server.listen(PORT, HOST, () => {
    console.log("martyrApp is running at http://" + HOST + ":" + PORT);
});
