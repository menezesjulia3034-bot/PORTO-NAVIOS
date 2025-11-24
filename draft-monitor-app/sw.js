/**
 * Service Worker para Draft Monitor
 * Permite funcionamento offline e cache de recursos
 */

const CACHE_NAME = 'draft-monitor-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/js/storage.js',
    '/manifest.json'
];

// ========================================
// INSTALAÇÃO
// ========================================

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker: Cache aberto');
            return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
                console.log('Service Worker: Erro ao cachear assets', err);
            });
        })
    );
    self.skipWaiting();
});

// ========================================
// ATIVAÇÃO
// ========================================

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Removendo cache antigo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// ========================================
// INTERCEPTAÇÃO DE REQUISIÇÕES
// ========================================

self.addEventListener('fetch', (event) => {
    // Apenas GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((response) => {
            // Retornar do cache se disponível
            if (response) {
                return response;
            }

            // Caso contrário, fazer requisição de rede
            return fetch(event.request).then((response) => {
                // Não cachear respostas inválidas
                if (!response || response.status !== 200 || response.type === 'error') {
                    return response;
                }

                // Clonar a resposta
                const responseToCache = response.clone();

                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });

                return response;
            }).catch(() => {
                // Retornar página offline se disponível
                return caches.match('/index.html');
            });
        })
    );
});

// ========================================
// SINCRONIZAÇÃO EM BACKGROUND
// ========================================

self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    try {
        // Sincronizar dados quando conexão for restaurada
        console.log('Service Worker: Sincronizando dados...');
    } catch (error) {
        console.error('Service Worker: Erro ao sincronizar', error);
    }
}

// ========================================
// NOTIFICAÇÕES PUSH
// ========================================

self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const options = {
        body: data.body || 'Nova notificação do Draft Monitor',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-96x96.png',
        tag: 'draft-monitor-notification',
        requireInteraction: false
    };

    event.waitUntil(
        self.registration.showNotification(data.title || 'Draft Monitor', options)
    );
});

// ========================================
// CLIQUE EM NOTIFICAÇÃO
// ========================================

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        clients.matchAll({ type: 'window' }).then((clientList) => {
            for (let i = 0; i < clientList.length; i++) {
                const client = clientList[i];
                if (client.url === '/' && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow('/');
            }
        })
    );
});

// ========================================
// MENSAGENS DO CLIENTE
// ========================================

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

console.log('Service Worker: Registrado com sucesso');
