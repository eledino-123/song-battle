// Service Worker: App-Hülle offline verfügbar. Die Suche und das Spiel brauchen natürlich Netz.
// VERSION wird beim Deployment automatisch ersetzt.
const VERSION = 'v1';
const SHELL = `songbattle-${VERSION}`;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/accounts.js', 'js/fx.js', 'js/auction.js', 'js/auction-themes.js', 'js/quiz.js', 'js/season.js', 'js/tiles.js', 'js/changelog.js', 'js/themes.js', 'js/music.js', 'js/judge.js', 'js/net.js', 'js/presence.js',
  'vendor/mqtt.min.js', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/helpcam.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('songbattle-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) c.put(e.request, res.clone());
      return res;
    } catch {
      return (await c.match(e.request, { ignoreSearch: true })) || new Response('Offline', { status: 503 });
    }
  })());
});
