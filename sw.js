const version = 'bcm-os-v1.1-4';
const base = new URL(self.registration.scope);
const shell = ['./','./index.html','./css/styles.css','./js/app.js','./js/gestures.js','./js/apps.js','./js/layout.js','./manifest.webmanifest','./images/bcm-os.svg','./images/bcm-os-192.png','./images/bcm-os-512.png'];
const wallpapers = ['liquid-titanium','midnight','monochrome','prism','obsidian','pearl']
 .map(name=>`./images/wallpapers/${name}.webp`);
const images = ['./images/myr-consultores.webp','./images/myr-portada.webp',...wallpapers];
const scopeUrls = new Set([...shell,...images].map(path=>new URL(path,base).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll([...shell,...wallpapers]))));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bcm-os-')&&key!==version).map(key=>caches.delete(key))))
));
self.addEventListener('fetch',event=>{
 const {request}=event;
 const url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 url.search='';
 if(!scopeUrls.has(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  try{
   const response=await fetch(request);
   if(response.ok&&!response.redirected)await cache.put(url.href,response.clone());
   return response;
  }catch{
   return await cache.match(url.href) || Response.error();
  }
 })());
});
