/* Lưu khung app trên máy: mở app hiện ngay, bản mới tự tải ngầm và dùng từ lần mở sau. Không lưu số liệu ở đây. */
const C = 'quanphan-v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./']))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('quanphan-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;                       // lời gọi tới Apps Script (POST) đi thẳng, không lưu
  const mine = u.origin === location.origin && u.pathname.startsWith('/quanphan/');
  const font = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  if (!mine && !font) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
