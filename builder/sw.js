// The game has moved. This removes the copy of the old game kept on the phone and opens the moved page. Saves are not touched
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{await caches.delete('bs-files');await caches.delete('bs-net');await self.clients.claim();const L=await self.clients.matchAll({type:'window'});await self.registration.unregister();for(const w of L)if(w.url.startsWith(new URL('./',self.location).href))w.navigate(w.url).catch(()=>{})})()));
