// الأبلكيشن بيتحمل من النت الأول (عشان أي تعديل يوصل على طول)،
// ولو مفيش نت بيفتح من النسخة المحفوظة.
// غيّر رقم النسخة هنا مع كل تعديل في أي ملف عشان الموبايلات تتحدث لوحدها.
const CACHE = 'schedule-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    // cache:'reload' عشان نتجاوز كاش المتصفح ونجيب أحدث نسخة فعلًا
    .then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })))))
    .then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      // network-first: بنجيب النسخة الجديدة من السيرفر (من غير كاش المتصفح)
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      // أوفلاين: النسخة المحفوظة
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  }));
});
