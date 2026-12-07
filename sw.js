self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((n) => n.startsWith('avant-apres-tiles-')).map((n) => caches.delete(n)));
    await self.registration.unregister();
  })());
});
