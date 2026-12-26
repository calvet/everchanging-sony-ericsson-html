// Makes the page start at once and work offline.
//
// - The pictures and tables in assets/ almost never change: the kept copy is answered right away
//   and refreshed in the background, for the next visit.
// - The page and its code are asked to the network first, so a new version shows up at once; the
//   kept copy is used when there is no connection or the network takes too long.

const CACHE = 'everchanging-v2';
const CACHE_PREFIX = 'everchanging-';
/** With a copy at hand, how long the network is waited for before the copy is used. */
const NETWORK_WAIT_MILLIS = 3000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
    // Caches of older versions go away; what they hold moves to this one first, so the page
    // still starts at once and without a connection (page and code are then refreshed from the
    // network as always)
    try {
        const cache = await caches.open(CACHE);
        for (const name of await caches.keys()) {
            if (name === CACHE || !name.startsWith(CACHE_PREFIX)) continue;
            const old = await caches.open(name);
            for (const request of await old.keys()) {
                // (older versions kept one copy of the page for each ?options address)
                if (new URL(request.url).search) continue;
                if (await cache.match(request)) continue;
                const response = await old.match(request);
                if (response) await cache.put(request, response);
            }
            await caches.delete(name);
        }
    } catch {
        // (no room, or storage denied: the network answers)
    }
    try {
        const cache = await caches.open(CACHE);
        for (const request of await cache.keys()) {
            if (new URL(request.url).search) await cache.delete(request);
        }
    } catch {
        // (as above)
    }
    await self.clients.claim();
})()));

self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    const answer = (async () => {
        const cache = await caches.open(CACHE);
        // Deep links (?scene=...) share the cached page
        const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
        // (kept without the ?options, or every different address would add one more copy)
        const key = request.mode === 'navigate' ? url.origin + url.pathname : request;
        const network = fetch(request).then((response) => {
            if (response.ok) cache.put(key, response.clone()).catch(() => {});
            return response;
        });
        if (!cached) return network;
        // (the request goes on after the copy is answered, and updates it for the next time)
        event.waitUntil(network.catch(() => {}));
        if (url.pathname.includes('/assets/')) return cached;
        return Promise.race([
            network.catch(() => cached),
            new Promise((resolve) => setTimeout(() => resolve(cached), NETWORK_WAIT_MILLIS)),
        ]);
    })();
    event.respondWith(answer);
});
