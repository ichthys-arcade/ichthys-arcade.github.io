const key='ichthys-'+self.registration.scope
const home=self.registration.scope
const urls=['./','./datenschutz/','games.js','i18n.js','app.webmanifest'].map(path=>new URL(path,home).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(urls))))
self.addEventListener('fetch',event=>{
 const request=event.request
 const url=request.url===home+'index.html'?home:request.url
 if(request.method!=='GET'||!urls.includes(url))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  try {
   const response=await fetch(request)
   if(response.ok)await cache.put(url,response.clone())
   return response
  }catch(error){return await cache.match(url)||Response.error()}
 })())
})
