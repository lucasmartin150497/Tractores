// Guarda la app en el celular para que abra aunque no haya señal en el campo.
const VERSION = 'tractores-20261211i';
const ARCHIVOS = [
  './', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest',
  'lib/cropper.min.js', 'lib/cropper.min.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Archivos propios: primero la red (para recibir actualizaciones), si no hay señal, la copia guardada.
  if (url.origin === location.origin) {
    e.respondWith(
      // no-cache: siempre pregunta a GitHub si hay una versión nueva (si no hay señal, usa la guardada).
      fetch(req, { cache: 'no-cache' }).then(r => {
        const copia = r.clone();
        caches.open(VERSION).then(c => c.put(req, copia));
        return r;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
    );
    return;
  }
  // Tipografías y librerías externas: la copia guardada si existe.
  if (url.hostname.endsWith('gstatic.com') || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(
      caches.match(req).then(r => r || fetch(req).then(res => {
        const copia = res.clone();
        caches.open(VERSION).then(c => c.put(req, copia));
        return res;
      }))
    );
  }
});
