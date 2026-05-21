/* v2026040302 — cache buster: invalida versão com alert de debug */
const CACHE_NAME = 'monte-universo-v2026040302';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './service-worker.js',
    './Logo_trans.png'
];

self.addEventListener('install', (e) => {
    self.skipWaiting(); // Ativa imediatamente, sem esperar tab fechar
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(keyList.map((key) => {
                if (key !== CACHE_NAME) {
                    console.log('[SW] Deletando cache antigo:', key);
                    return caches.delete(key);
                }
            }));
        }).then(() => self.clients.claim())
    );
});

// Network-First: sempre tenta buscar na rede, usa cache só se offline
self.addEventListener('fetch', (e) => {
    e.respondWith(
        fetch(e.request).then((response) => {
            // Atualiza cache com versão mais recente
            return caches.open(CACHE_NAME).then((cache) => {
                cache.put(e.request, response.clone());
                return response;
            });
        }).catch(() => {
            // Fallback para cache quando offline
            return caches.match(e.request);
        })
    );
});
