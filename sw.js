// Receives a voice note shared from another app, such as a messaging app, and hands it to the page.
// The file stays in this browser and is deleted as soon as the page has read it. Nothing else is cached.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'POST' || !url.pathname.endsWith('/share')) return;
  e.respondWith((async () => {
    try {
      const file = (await e.request.formData()).get('clip');
      if (file && file.size) await (await caches.open('shared')).put('clip', new Response(file, { headers: { 'content-type': file.type || 'audio/ogg', 'x-name': encodeURIComponent(file.name || '') } }));
    } catch { /* open the page without a file */ }
    return Response.redirect('./?shared=1', 303);
  })());
});
