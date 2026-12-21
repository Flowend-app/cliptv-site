// ClipTV Beheer als app: de pagina zelf komt altijd vers van het net; lukt dat niet, dan uit de bewaarde kopie.
// Cijfers gaan hier niet doorheen: die haalt de pagina rechtstreeks bij Supabase en bewaart zelf de laatste stand.
const KOPIE = 'beheer-1', LETTERS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('beheer-') && n !== KOPIE).map(n => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !LETTERS.includes(u.origin))) return
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const kopie = r.clone(); caches.open(KOPIE).then(c => c.put(e.request, kopie)) }
    return r
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())))
})
