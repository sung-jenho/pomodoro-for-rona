const CACHE_NAME = 'pomodoro-v10';
const ASSETS = [
    './',
    './index.html',
    './css/styles.css',
    './js/app.js',
    './js/timer.js',
    './js/ui.js',
    './js/settings.js',
    './js/stats.js',
    './js/background-upload.js',
    './js/ambient-sounds.js',
    './manifest.json',
    './images/icon.svg',
    './images/background.gif',
    './images/focus.gif',
    './images/short-break.gif',
    './images/long-break.gif',
    'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                // Return cached response if found
                if (cachedResponse) {
                    return cachedResponse;
                }

                // Otherwise fetch from network
                return fetch(event.request).catch(() => {
                    // If offline and request fails, we can optionally return a fallback here
                });
            })
    );
});
