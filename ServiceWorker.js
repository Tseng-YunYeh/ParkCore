
const cacheName = "DefaultCompany-ParkCore-0.1.1";

const contentToCache = [
    "Build/ParkCore.loader.js",
    "Build/ParkCore.framework.js.unityweb",
    "Build/ParkCore.data.unityweb",
    "Build/ParkCore.wasm.unityweb",
    "TemplateData/style.css"
];

// Installation du Service Worker
self.addEventListener("install", function (e) {
    console.log("[Service Worker] Install");

    e.waitUntil((async function () {
        const cache = await caches.open(cacheName);

        console.log("[Service Worker] Caching app shell and content");

        await cache.addAll(contentToCache);
    })());

    self.skipWaiting();
});

// Activation du Service Worker
self.addEventListener("activate", function (e) {
    e.waitUntil((async function () {
        const cacheNames = await caches.keys();

        await Promise.all(
            cacheNames.map(function (name) {
                if (name !== cacheName) {
                    return caches.delete(name);
                }
            })
        );

        await self.clients.claim();
    })());
});

// Gestion des requêtes
self.addEventListener("fetch", function (e) {

    const request = e.request;

    // Ne jamais mettre en cache les requêtes POST, DELETE, etc.
    if (request.method !== "GET") {
        return;
    }

    // Ne pas intercepter les requêtes externes
    if (new URL(request.url).origin !== self.location.origin) {
        return;
    }

    e.respondWith((async function () {

        let response = await caches.match(request);

        console.log(
            `[Service Worker] Fetching resource: ${request.url}`
        );

        if (response) {
            return response;
        }

        try {
            response = await fetch(request);

            if (response.ok) {
                const cache = await caches.open(cacheName);

                await cache.put(request, response.clone());

                console.log(
                    `[Service Worker] Cached: ${request.url}`
                );
            }

            return response;

        } catch (error) {
            console.error("[Service Worker] Fetch error:", error);
            throw error;
        }

    })());
});
