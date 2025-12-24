const CACHE = "urbanwear-v1";

const PRECACHE = [
  "/",
  "/index.html",
  "/css/reset.css",
  "/css/app.css",
  "/manifest.webmanifest",

  "/pages/catalog.html",
  "/pages/product.html",
  "/pages/cart.html",
  "/pages/checkout.html",
  "/pages/soon.html",
  "/pages/contacts.html",
  "/pages/team.html",

  "/assets/img/ui/placeholder.jpg",
  "/assets/img/products/p1.jpg",
  "/assets/img/products/p2.jpg",
  "/assets/img/products/p3.jpg",
  "/assets/img/products/p4.jpg",
  "/assets/img/icons/icon-192.png",
  "/assets/img/icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k !== CACHE ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);

  if (req.method !== "GET") return;

  const isAsset =
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".jpg") ||
    url.pathname.endsWith(".jpeg") ||
    url.pathname.endsWith(".webp") ||
    url.pathname.endsWith(".svg");

  if (isAsset) {
    e.respondWith(
      caches.match(req).then(cached =>
        cached ||
        fetch(req).then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
          return res;
        })
      )
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached =>
      cached ||
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match("/index.html"))
    )
  );
});
