/* MR Group Workplace: always loads the newest version, and still opens the page when the internet is weak */
const C = 'mr-group-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mr-group-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), key = r.mode === 'navigate' ? './' : u.pathname;
    try {
      const x = await fetch(r.mode === 'navigate' ? u.origin + u.pathname : r, { cache: 'no-cache' });
      if (x.ok) c.put(key, x.clone());
      return x;
    } catch (err) {
      const x = await c.match(key);
      if (x) return x;
      throw err;
    }
  })());
});
