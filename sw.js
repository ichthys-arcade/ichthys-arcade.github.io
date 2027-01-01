const home = self.registration.scope
const key = 'ichthys-' + home
const paths = ['./','datenschutz/','games.js','i18n.js','app.webmanifest','icon.svg','previews/sternpfad.webp','previews/kuechenzauber.webp','previews/four-in-a-row.svg']
const urls = paths.map(path => new URL(path, home).href)
self.addEventListener('install', event => {
  event.waitUntil(caches.open(key).then(cache => cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))))
})

async function serve(request, url) {
  let response
  try {
    response = await fetch(request, {cache:'no-cache'})
  } catch (error) {
    return (await caches.match(url,{cacheName:key}).catch(()=>null)) || Response.error()
  }
  if (response.status >= 500 || response.status === 408 || response.status === 429) {
    return (await caches.match(url,{cacheName:key}).catch(()=>null)) || response
  }
  if (response.ok && !response.redirected && response.status === 200) {
    try {
      const cache = await caches.open(key)
      await cache.put(url, response.clone())
    } catch { /* Storage may be full. Keep serving the network response. */ }
  }
  return response
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  if (url.href === home+'index.html' || url.href === home+'datenschutz/index.html') {
    url.pathname = url.pathname.slice(0,-10)
  }
  // Only gallery-owned thumbnails may be cached, never other games.
  if (request.destination === 'image' && url.href.startsWith(home+'previews/')) {
    event.respondWith(serve(request,request.url))
    return
  }
  if (urls.includes(url.href)) event.respondWith(serve(request,url.href))
})
