const root=self.registration.scope
const cacheName='kuechenzauber-v1'
const files=["./", "app.webmanifest", "assets/agnes.png", "assets/burger.png", "assets/carbonara.png", "assets/carbonara.svg", "assets/chefs.png", "assets/cookies.svg", "assets/delivery.svg", "assets/dumplings.svg", "assets/fall.svg", "assets/fondue.png", "assets/fondue.svg", "assets/halloween.png", "assets/icon.png", "assets/items/apple.svg", "assets/items/bacon.svg", "assets/items/berry.svg", "assets/items/bread.svg", "assets/items/broccoli.svg", "assets/items/butter.svg", "assets/items/button.svg", "assets/items/carrot.svg", "assets/items/cheese.svg", "assets/items/chocolate.svg", "assets/items/curd.svg", "assets/items/egg.svg", "assets/items/feather.svg", "assets/items/flour.svg", "assets/items/garlic.svg", "assets/items/jam.svg", "assets/items/ketchup.svg", "assets/items/leaf.svg", "assets/items/lemon.svg", "assets/items/meat.svg", "assets/items/milk.svg", "assets/items/mushroom.svg", "assets/items/onion.svg", "assets/items/orange.svg", "assets/items/pasta.svg", "assets/items/peanut.svg", "assets/items/pepper.svg", "assets/items/potato.svg", "assets/items/pumpkin.svg", "assets/items/salami.svg", "assets/items/sock.svg", "assets/items/spider.svg", "assets/items/stone.svg", "assets/items/sugar.svg", "assets/items/tomato.svg", "assets/items/vanilla.svg", "assets/items/walnut.svg", "assets/items/yeast.svg", "assets/kitchen.svg", "assets/laundry.svg", "assets/magic.svg", "assets/pancake.png", "assets/pancake.svg", "assets/peek.svg", "assets/pierogi.png", "assets/pizza.png", "assets/ragu.png", "assets/ragu.svg", "assets/sacher.png", "assets/sacher.svg", "assets/sandwich.png", "assets/snack.svg", "assets/socks.png", "assets/stir.svg", "assets/waffles.png", "assets/waffles.svg", "assets/woodstock.png", "assets/zapiekanka.png", "assets/zapiekanka.svg", "effects.js", "english.js", "game.js", "home.css", "icon192.png", "menu.js", "rain.css", "release.js", "scenes.js", "style.css"].map(path=>new URL(path,root).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('kuechenzauber-v')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search='';url.hash=''
 if(url.href===root+'index.html')url.pathname=url.pathname.slice(0,-10)
 if(files.includes(url.href))event.respondWith(caches.match(url.href,{cacheName}).then(hit=>hit||fetch(event.request)))
})
