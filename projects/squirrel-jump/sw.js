const cache='squirrel-jump-2-v2.5.2'
const bundle='play.js?v=2.5.2'
const files=['./','index.html',bundle,'manifest.webmanifest','icon192.png','icon512.png']
self.oninstall=e=>e.waitUntil((async()=>{
 const store=await caches.open(cache)
 await store.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys()){
  if(key.startsWith('squirrel-jump-2-')&&key!==cache)await caches.delete(key)
 }
})())
self.onfetch=e=>{
 const req=e.request,scope=self.registration.scope
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const url=new URL(req.url)
 if(req.mode==='navigate'&&['./','index.html'].some(p=>url.pathname===new URL(p,scope).pathname)){
  // Always check for the current shell. Keep the installed shell and its
  // matching game bundle together for offline launches, even with a query.
  e.respondWith((async()=>{
   try{
    const res=await fetch(req,{cache:'no-store'})
    if(res.ok)return res
   }catch{}
   return (await caches.open(cache)).match('./')
  })())
 }else if(files.some(p=>req.url===new URL(p,scope).href)){
  e.respondWith(caches.open(cache).then(async store=>(await store.match(req))||fetch(req)))
 }
}
