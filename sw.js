const V="hauky-v7-pages-fix";
const BASE=self.registration.scope;
const FILES=[
  "", "index.html", "manifest.json", "logo.jpg",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  ...Array.from({length:30},(_,i)=>"icons/"+String(i+1).padStart(2,"0")+".jpg"),
  ...["01.jpg","02.webp","03.webp","04.jpg","05.webp","06.jpg","07.jpg","08.jpg","09.webp","10.jpg","11.jpg","12.jpg"].map(x=>"wallpaper/"+x)
].map(p=>new URL(p,BASE).toString());

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith("hauky-")&&k!==V).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok && u.href.startsWith(BASE)){
        const copy=r.clone();
        caches.open(V).then(c=>c.put(e.request,copy));
      }
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match(new URL("index.html",BASE).toString())))
  );
});
