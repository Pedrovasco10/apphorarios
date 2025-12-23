// Service Worker para Sistema de Horários da Academia
// Funciona offline e salva os arquivos no cache
const CACHE_NAME = 'gym-schedule-v1';

// Instalar Service Worker
self.addEventListener('install', (event) => {
  self.skipWaiting(); // Ativar imediatamente
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Não bloquear se alguns arquivos não carregarem
      return cache.addAll([
        './index.html',
        './styles.css',
        './script.js'
      ]).catch(() => {
        console.log('Alguns arquivos não foram cacheados, mas tudo bem!');
      });
    })
  );
});

// Ativar Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim(); // Controlar todas as páginas imediatamente
});

// Interceptar requisições - funciona offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Retornar do cache se disponível, senão buscar na rede
      return response || fetch(event.request).catch(() => {
        // Se estiver offline e não tiver no cache, retornar página offline
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

