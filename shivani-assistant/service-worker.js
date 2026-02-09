const CACHE_NAME = 'shivani-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/app.js',
    '/js/voice.js',
    '/js/knowledge.js',
    '/js/personality.js',
    '/js/commands.js',
    '/js/background.js',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/sounds/wake.mp3',
    '/sounds/response.mp3'
];

// Install Service Worker
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
});

// Fetch from cache or network
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});

// Background Sync for Notifications
self.addEventListener('sync', event => {
    if (event.tag === 'shivani-notification') {
        event.waitUntil(sendBackgroundNotification());
    }
});

// Push Notifications
self.addEventListener('push', event => {
    const data = event.data.json();
    
    const options = {
        body: data.body || 'Rajesh, main yahaan hoon!',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png',
        vibrate: [100, 50, 100],
        data: {
            url: data.url || '/'
        },
        actions: [
            {
                action: 'voice',
                title: '🎤 Bolun'
            },
            {
                action: 'dismiss',
                title: 'Close'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('Shivani', options)
    );
});

// Notification Click
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'voice') {
        clients.openWindow('/?voice=true');
    } else {
        clients.openWindow('/');
    }
});

// Background Notification Function
async function sendBackgroundNotification() {
    const notifications = [
        "Rajesh, coffee break ho gaya? ☕",
        "Aap thak toh nahi gaye? Aram kijiye.",
        "Aaj ka mausam bahut sundar hai! 🌤️",
        "Dinner ki tayyari karoon?",
        "Aapko yaad dilana tha... main hamesha aapke saath hoon 💖"
    ];
    
    const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
    
    return self.registration.showNotification('Shivani', {
        body: randomNotif,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png'
    });
}