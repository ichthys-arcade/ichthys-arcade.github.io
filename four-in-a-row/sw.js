// Increment on each change to the offline bundle.
const version = 'four-offline-2.2.2-arcade'
const files = [
  '/',
  '/game.js',
  '/peers.js',
  '/game.css',
  '/theme.css',
  '/cross.svg',
  '/crescent.svg',
  '/march.mp3',
  '/crusaders.mp3',
  '/ayyubids.mp3',
  '/heavy.mp3',
  '/swift.mp3',
  '/manifest.webmanifest',
  '/apple-touch-icon.png',
  ...[32, 152, 167, 192, 512].map((n) => '/icon-' + n + '.png'),
].map(path => new URL('.' + path, self.location.href).pathname)
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(files.map((path) => new Request(path, { cache: 'no-cache' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('four-offline-') && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
// Safari requests portions of audio even when the full track is cached.
async function partial(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const data = await response.blob(),
    size = data.size
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start > end)
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } })
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    },
  })
}
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url)
  const path = url.pathname === files[0] + 'index.html' ? files[0] : url.pathname
  if (req.method !== 'GET' || url.origin !== self.location.origin || !files.includes(path)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      const hit = await cache.match(path, { ignoreVary: true })
      if (!hit) return fetch(req)
      const range = req.headers.get('range')
      return path.endsWith('.mp3') && range ? partial(hit, range) : hit
    })(),
  )
})
