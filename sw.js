// Copia locale del sito per l'uso senza rete. La versione cambia a ogni rigenerazione.
const V = '708dd6a3d8', CACHE = 'sdo-' + V;
const FILE = ["./", "prontuario.html", "fonti.html", "Prontuario_SDO_urologia_A5.pdf", "stile.css?v=708dd6a3d8", "nucleo.js?v=708dd6a3d8", "app.js?v=708dd6a3d8", "prontuario.js?v=708dd6a3d8", "icona-192.png?v=708dd6a3d8", "manifest.webmanifest?v=708dd6a3d8", "dati/indice.json?v=708dd6a3d8", "dati/icd10im-elenco.json?v=708dd6a3d8", "dati/icd10im-generale.json?v=708dd6a3d8", "dati/icd10im-speciale.json?v=708dd6a3d8", "dati/cipi-elenco.json?v=708dd6a3d8", "dati/cipi-generale.json?v=708dd6a3d8", "dati/cipi-speciale.json?v=708dd6a3d8"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sdo-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.searchParams.has('v')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; }
  // pagine: prima la rete (così si vede subito una versione nuova), poi la copia locale
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
