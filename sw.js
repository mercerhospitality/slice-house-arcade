/* Offline cache for the Slice House Arcade. Bump VERSION on every deploy so phones pick up the new games. */
const VERSION = 'sha-2026-12-23-5';
const CORE = ['./', 'common.css', 'common.js', 'logo.png', 'logo-red.png', 'manifest.webmanifest',
  'icons/icon-192.png?v=2', 'icons/icon-512.png?v=2', 'icons/apple-touch-icon.png?v=2', 'icons/favicon-64.png?v=2',
  'board.html', 'build.html', 'catch.html', 'dash.html', 'dough.html', 'eighteen.html', 'ferment.html', 'index.html', 'memory.html', 'peel.html', 'prep.html', 'router.html', 'rush.html', 'scratch.html', 'season.html', 'spin.html', 'stack.html', 'sudoku.html', 'toss.html', 'trivia.html', 'tycoon.html', 'wordle.html',
  '850.html', 'delivery-rush.html', 'vendor/three-r128.min.js', 'vendor/three-r128-post.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Music streams straight from the network (range requests don't cache well).
  if (/\/(music|sfx)\//.test(url.pathname)) return;
  // Scores, rewards and Wix calls always go to the network.
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  // Pages: network first so updates show right away, cache when offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // Everything else: cache first, refresh in the background.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
