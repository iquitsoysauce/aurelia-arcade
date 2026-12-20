const key='aurelia-arcade-'+"b6236b650519";
const files=["./","./app.webmanifest","./c0.png","./c1.png","./c2.png","./c3.png","./c4.png","./c5.png","./engine.js","./grove.jpg","./index.html","./jungle.jpg","./m00.png","./m01.png","./m02.png","./m03.png","./m10.png","./m11.png","./m12.png","./m13.png","./m20.png","./m21.png","./m22.png","./m23.png","./m30.png","./m31.png","./m32.png","./m33.png","./mesa.jpg","./motion.css","./motion.js","./palace.jpg","./play.js","./style.css"];
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith('aurelia-arcade-')&&old!==key)await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 event.respondWith(caches.open(key).then(async c=>(await c.match(req,{ignoreSearch:true}))||fetch(req)));
});
