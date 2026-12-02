/* Service worker do Diário de Sintomas: funciona sem internet depois da primeira visita.
   As anotações da paciente ficam no aparelho (localStorage) e não passam por aqui. */
const VERSAO = 'diario-menopausa-v3';
const ARQUIVOS = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './fonts/inter-400.woff2', './fonts/inter-500.woff2', './fonts/inter-600.woff2', './fonts/inter-700.woff2',
  './fonts/playfair-500.woff2', './fonts/playfair-600.woff2', './fonts/playfair-700.woff2', './fonts/playfair-500-italic.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // pagina: tenta a rede (pega atualizacoes) e cai no cache se estiver sem internet
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(ch => ch.put('./index.html', c)); return r; })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }
  // demais arquivos: cache primeiro
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(resp => {
    const c = resp.clone(); caches.open(VERSAO).then(ch => ch.put(req, c)); return resp;
  })));
});