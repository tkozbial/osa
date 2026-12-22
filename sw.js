/* OSA – service worker aplikacji instalowanej z przeglądarki (PWA).
   Trzyma kopię programu w pamięci przeglądarki → program działa bez internetu.
   Wersja (2026.12.22.2349 podstawiane przez build) jest w nazwie pamięci: nowa wersja na serwerze = zmieniony sw.js →
   przeglądarka instaluje go w tle; strona pokazuje „Dostępna nowa wersja – Uruchom ponownie” i wysyła 'skip'. */
const V = '2026.12.22.2349', C = 'osa-' + V;
const FILES = ['./', './index.html', './data/Dane_bazowe.xlsx', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('osa-') && x !== C).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
/* najpierw kopia z pamięci (ta sama wersja co sw.js), w razie braku – sieć */
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(r, { ignoreSearch: true })
    .then(m => m || (r.mode === 'navigate' ? c.match('./index.html') : null))
    .then(m => m || fetch(r))));
});
