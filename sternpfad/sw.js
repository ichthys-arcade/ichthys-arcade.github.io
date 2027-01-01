// Bump the cache version when the artwork or manifest changes.
const key='ichthys-sternpfad-v2'
const home=self.registration.scope
const assets=['sky.webp','icon.svg','small.png','icon.png','app.webmanifest']
const urls=[home,...assets.map(file=>new URL(file,home).href)]

function canonical(address){
 const url=new URL(address)
 url.search=''
 url.hash=''
 if(url.href===home+'index.html')return home
 return urls.includes(url.href)?url.href:null
}

self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 // Install atomically, leaving the previous worker intact if any file fails.
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})())

self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 await caches.delete('ichthys-sternpfad-v1')
})())

self.onmessage=event=>{
 if(event.data!=='check-offline'||!event.ports[0])return
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(key)
   const saved=await Promise.all(urls.map(url=>cache.match(url)))
   event.ports[0].postMessage(saved.every(r=>r?.status===200))
  }catch{event.ports[0].postMessage(false)}
 })())
}

async function serve(request,url){
 let cache,saved
 try{
  cache=await caches.open(key)
  saved=await cache.match(url)
 }catch{ /* Storage can be disabled. Keep online play available. */ }
 if(saved&&url!==home)return saved
 // Revalidate the game on launch. Avoid blocking on a stalled connection.
 const controller=new AbortController()
 const timer=saved?setTimeout(()=>controller.abort(),3000):null
 try{
  const response=await fetch(request,{cache:'no-cache',signal:controller.signal})
  if(response.status!==200||response.redirected)return saved||response
  if(cache)await cache.put(url,response.clone()).catch(()=>{})
  return response
 }catch{return saved||Response.error()}
 finally{if(timer!==null)clearTimeout(timer)}
}
self.onfetch=event=>{
 const request=event.request
 if(request.method!=='GET'||request.headers.has('range'))return
 const url=canonical(request.url)
 if(url)event.respondWith(serve(request,url))
}
