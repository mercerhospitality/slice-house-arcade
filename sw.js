/* Offline cache for the Slice House Arcade. Bump VERSION on every deploy so phones pick up the new games. */
const VERSION = 'sha-2026-12-23-ferment-holes';
const CORE = ['./', 'common.css', 'common.js', 'gamepad.js?v=4', 'storefronts.js', 'words5.js', 'controller.html', 'logo.png', 'logo-red.png', 'manifest.webmanifest',
  'icons/icon-192.png?v=2', 'icons/icon-512.png?v=2', 'icons/apple-touch-icon.png?v=2', 'icons/favicon-64.png?v=2',
  'build.html', 'catch.html', 'dash.html', 'dough.html', 'eighteen.html', 'ferment.html', 'index.html', 'memory.html', 'peel.html', 'prep.html', 'router.html', 'rush.html', 'scratch.html', 'season.html', 'spin.html', 'stack.html', 'sudoku.html', 'toss.html', 'trivia.html', 'tycoon.html', 'wordle.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
  if (/\/music\//.test(url.pathname)) return;
  // Scores, rewards and Wix calls always go to the network.
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  // Pages and code (.html, .js, .css): newest first, always checked with the server, so a new page never runs old code.
  // The saved copy is used when offline, or when the network takes over 4 seconds.
  if (req.mode === 'navigate' || (url.origin === location.origin && /(\/|\.html|\.js|\.css)$/.test(url.pathname))) {
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(x => x.put(req, c))); } return r; });
    const saved = () => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match(req, { ignoreSearch: true }).then(q => q || caches.match('index.html')) : undefined));
    const slow = new Promise(ok => setTimeout(ok, 4000)).then(saved).then(r => r || net);
    e.respondWith(Promise.race([net, slow]).catch(() => saved().then(r => r || Response.error())));
    return;
  }
  // Everything else: cache first, refresh in the background.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
