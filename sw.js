// Works offline: every file of the app is stored on install, then refreshed from the network on each visit.
// Same-origin files are network-first, so an update is live at once and no version number has to be raised.
const CACHE = 'b2-trainer-v5';
const ASSETS = [
  './', './index.html', './app.css', './ui/ui.css', './ui/ui.js', './ui/i18n.js', './ui/bilder.js', './ui/bilder.css', './ui/bilder.svg', './manifest.json', './icon-192.png', './icon-512.png',
  './template.json', './merkbilder.json', './diskussionen.json', './Grammatik.json', './alte-inhalte.json',
  './stimme/stimme.js', './stimme/neural.js', './stimme/tts-worker.js', './stimme/frame.html', './stimme/ort.wasm.bundle.min.mjs',
  './sprechen/', './sprechen/index.html', './sprechen/app.css',
  './sprechen/js/app.js', './sprechen/js/dom.js', './sprechen/js/store.js', './sprechen/js/speech.js',
  './sprechen/js/partner.js', './sprechen/js/analyse.js', './sprechen/js/teil2.js',
  './sprechen/data/teil1.json', './sprechen/data/teil3.json', './sprechen/data/redemittel.json',
];
// Filled by stimme/tts-worker.js when a learner picks a natural voice (about 160 MB): updates must leave it alone.
const VOICES = 'b2-stimme-1';
// Fonts and the Firebase library never change under the same address. Translations and account data are never cached.
const FIXED = /^https:\/\/(fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com\/firebasejs)\//;
const WAIT = 3000;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function save(request, response) {
  if (response.ok || response.type === 'opaque') await (await caches.open(CACHE)).put(request, response.clone()).catch(() => {});
  return response;
}
async function networkFirst(request, stored) {
  const fresh = fetch(request).then((r) => save(request, r));
  if (!stored) return fresh;
  // A slow connection must not hold the page back: after WAIT ms the stored copy is used.
  const late = new Promise((done) => setTimeout(done, WAIT, stored));
  return Promise.race([fresh.catch(() => stored), late]);
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (FIXED.test(url.href)) {
    e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request).then((r) => save(e.request, r))));
  } else if (url.origin === location.origin && !url.pathname.includes('/api/') && !url.pathname.endsWith('.wasm')) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => networkFirst(e.request, hit)));
  }
});
