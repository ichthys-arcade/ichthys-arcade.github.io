const key='ichthys-sternpfad-v1', urls=['./','index.html','sky.webp','icon.svg','small.png','icon.png','app.webmanifest'].map(x=>new URL(x,self.registration.scope).href)
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(urls)))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method==='GET'&&urls.includes(e.request.url))e.respondWith((async()=>{
 const c=await caches.open(key)
 try{const r=await fetch(e.request);if(r.ok){await c.put(e.request,r.clone()).catch(()=>{});return r}return await c.match(e.request)||r}
 catch{return await c.match(e.request)||Response.error()}
 })())
}
