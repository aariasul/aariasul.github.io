/* ==========================================================================
   GARAGE RAMÍREZ — SERVICE WORKER (CACHÉ DE VELOCIDAD SIN PWA)
   ========================================================================== */

const CACHE_NAME = 'garage-ramirez-v1';

const ASSETS_CACHE = [
  './',
  './index.html',
  './servicios.html',
  './accidentes.html',
  './nosotros.html',
  './css/variables.css',
  './css/styles.css',
  './js/main.js',
  './assets/img/gr-logo-header.svg',
  './assets/icons/gr-icon-50x50.png',
  './assets/icons/gr-icon-192x192.png',
  './assets/img/hero-taller-garage-ramirez.webp',
  './assets/img/servicio-pintura-cabina.webp',
  './assets/img/servicio-calibracion-adas.webp',
  './assets/img/servicio-aseguradoras-detailing.webp',
  './assets/img/servicio-aseguradoras.webp',
  './assets/img/Logo-INS-color.png',
  './assets/img/Banco-LAFISE-1.png',
  './assets/img/ASSA-Seguros-300x104-1.png',
  './assets/img/Banco-Davivienda-300x104-1.png',
  './assets/img/caso-toyota-antes.webp',
  './assets/img/caso-toyota-despues.webp',
  './assets/img/caso-bmw-antes.webp',
  './assets/img/caso-bmw-despues.webp',
  './assets/img/caso-volvo-antes.webp',
  './assets/img/caso-volvo-despues.webp'
];

// 1. Instalación: Precargar recursos críticos en caché
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. Activación: Eliminar versiones antiguas de caché automáticamente
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Estrategia de red: Network-First para HTML (siempre fresco) y Cache-First para estáticos
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const esPaginaHTML = event.request.mode === 'navigate' ||
                       event.request.headers.get('accept')?.includes('text/html');

  if (esPaginaHTML) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      });
    })
  );
});