const CACHE_NAME = "corporatum-cr-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./IAID-share.html",
  "./manifest.json",
  "./CorporatumCR-icon-512x512.svg",
  "./css/styles.css",
  "./css/share.css",
  "./js/app.js",
  "./js/install.js",
  "./js/language.js",
  "./js/share.js",
  "./assets/documents/Eliecer-Cordero.vcf",
  "./assets/images/bg01.svg",
  "./assets/images/CorporatumCR-icon-50x50.png",
  "./assets/images/CorporatumCR-icon-512x512.svg",
  "./assets/images/favicon.png",
  "./assets/images/QR_code.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});