
const CACHE_NAME = "triangle-math-v11";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./games.html",
    "./municipality.html",
    "./statistics.html",
    "./statistics-north-west.html",
    "./statistics-east.html",
    "./statistics-sector.html",
    "./statistics-summary.html",
    "./brand.css",
    "./logo.jpg",
    "./triangle.html",
    "./malaufgaben.html",
    "./arithmetic.html",
    "./martyrApp.html",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// Install: Save application files
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(FILES_TO_CACHE);
            })
    );

    self.skipWaiting();
});

// Activate: Remove old caches
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );

        })
    );

    self.clients.claim();
});

// Fetch: Load files from cache when available
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    if (response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, copy);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    return caches.match(event.request)
                        .then(cachedResponse => {
                            return cachedResponse || caches.match("./index.html");
                        });
                })
        );
        return;
    }

    event.respondWith(

        caches.match(event.request)
            .then(cachedResponse => {

                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(event.request);

            })

    );

});
