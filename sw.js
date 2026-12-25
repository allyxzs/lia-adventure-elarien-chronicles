'use strict';
importScripts('./offline-list.js');
const scope = self.registration.scope;
const prefix = 'elarien:' + scope + ':';
const nameCache = prefix + revision;
const urls = new Set(files.map((path) => new URL(path, scope).href));

// Cada revisão tem cache próprio. O navegador mantém a versão ativa se a instalação falhar.
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(nameCache);
      const queue = [...urls];
      async function download() {
        while (queue.length) {
          const url = queue.shift();
          const response = await fetch(url, { cache: 'reload' });
          if (!response.ok || response.redirected) throw Error('Falha ao preparar ' + url);
          await cache.put(url, response);
        }
      }
      await Promise.all(Array.from({ length: 6 }, download));
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== nameCache) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  ),
);

async function serve(req, key) {
  const cache = await caches.open(nameCache);
  const response = await cache.match(key);
  if (!response) return fetch(req);
  const range = req.headers.get('Range');
  if (!range) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return fetch(req);
  const bytes = await response.arrayBuffer();
  const from = Number(match[1]),
    to = match[2] ? Math.min(Number(match[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
  if (from > to)
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
  return new Response(bytes.slice(from, to + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type'),
      'Content-Range': 'bytes ' + from + '-' + to + '/' + bytes.byteLength,
      'Content-Length': to - from + 1,
      'Accept-Ranges': 'bytes',
    },
  });
}
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return;
  const path = new URL(req.url);
  path.search = '';
  const key = path.href === scope ? scope + 'index.html' : path.href;
  if (urls.has(key)) event.respondWith(serve(req, key));
});
