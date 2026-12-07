// Guarda o app no aparelho para abrir sem internet. Os livros ficam no cache do próprio Firestore.
const CACHE = 'td-v1';
const SHELL = ['./', './index.html', './firebase-config.js', './manifest.json', './icon-192.png', './icon-512.png', './icon-180.png'];
const CDN = /(^|\.)(gstatic\.com|jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com)$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const same = u.origin === location.origin;
  if (same && u.pathname.endsWith('acervo.json')) return;
  if (!same && !CDN.test(u.hostname)) return;
  if (u.hostname.endsWith('gstatic.com') && !u.pathname.endsWith('.js') && !u.hostname.startsWith('fonts')) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: same });
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
