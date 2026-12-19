const CACHE_NAME = 'kannada-learn-v21';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/app.js',
    '/js/data.js',
    '/js/auth.js',
    '/js/firebase-config.js',
    '/js/progress-tracker.js',
    '/js/gamification.js',
    '/js/daily.js',
    '/js/srs.js',
    '/js/quiz.js',
    '/js/games.js',
    '/js/talk.js',
    '/js/scenarios.js',
    '/favicon.svg',
    '/manifest.json',
    '/pages/lessons.html',
    '/pages/videos.html',
    '/pages/phrases.html',
    '/pages/talk.html',
    '/pages/quiz.html',
    '/pages/flashcards.html',
    '/pages/games.html',
    '/pages/leaderboard.html',
    '/pages/scenarios.html',
    '/pages/daily.html',
    '/pages/resources.html',
    '/pages/settings.html',
    '/js/onboarding.js',
];

// Install — cache static assets
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Activate — clean old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Fetch — network first for API/Firebase, cache first for static
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Skip non-GET and cross-origin API calls
    if (event.request.method !== 'GET') return;
    if (url.pathname.startsWith('/api/')) return;
    if (url.hostname.includes('firebaseio.com') ||
        url.hostname.includes('generativelanguage.googleapis.com') ||
        url.hostname === 'translate.googleapis.com') {
        return;
    }
    // Fonts — cache first
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
        event.respondWith(
            caches.match(event.request).then(cached =>
                cached || fetch(event.request).then(resp => {
                    const clone = resp.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                    return resp;
                })
            )
        );
        return;
    }

    // Static assets — stale while revalidate
    event.respondWith(
        caches.match(event.request).then(cached => {
            const fetchPromise = fetch(event.request).then(resp => {
                if (resp.ok) {
                    const clone = resp.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                }
                return resp;
            }).catch(() => cached);

            return cached || fetchPromise;
        })
    );
});
