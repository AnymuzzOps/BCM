const version = 'bcm-os-v1.1-42';
const base = new URL(self.registration.scope);
const guarded = new URL(self.location.href).searchParams.has('turnstile');
const shell = ['./','./index.html','./css/styles.css','./fonts/space-grotesk-latin.woff2','./css/adaptive.css','./css/desktop-apps.css','./css/desktop-dimensions.css','./js/adaptive.js','./js/app.js','./js/ideas.js','./js/icons.js','./js/glass/surfaces.js','./js/glass/renderer.js','./js/glass/shader.js','./js/gestures.js','./js/apps.js','./js/about.js','./js/services.js','./js/world-clock.js','./js/news.js','./js/weather.js','./js/vendor/tz-lookup.js','./js/arcade.js','./js/layout.js','./manifest.webmanifest','./images/myr-favicon.svg','./images/bcm-os.svg','./images/bcm-os-192.png','./images/bcm-os-512.png'];
const wallpapers = ['midnight-horizon','titanium-architecture','dark-prism','eclipse','pearl','aurora'];
const wallpaperUrl = (name, suffix='') => new URL(`./images/wallpapers/v2/${name}${suffix}.webp`,base).href;
const wallpaperPreviews = new Map(wallpapers.flatMap(name=>[
 [wallpaperUrl(name,'-720'),wallpaperUrl(name,'-thumb')],
 [wallpaperUrl(name),wallpaperUrl(name,'-thumb')]
]));
const images = guarded ? [] : ['./images/myr-consultores.webp','./images/myr-portada.webp','./images/sushi-mark.svg','./images/sushi-desktop.webp','./images/sushi-mobile.webp','./images/aurea-mark.svg','./images/aurea-desktop.webp','./images/aurea-mobile.webp','./images/saltapark-mark.svg','./images/saltapark-desktop.webp','./images/saltapark-mobile.webp'];
const cacheableShell = guarded ? shell.filter(path => !path.startsWith('./js/')).concat('./js/turnstile-boot.js') : shell;
const scopeUrls = new Set([
 ...[...cacheableShell,...images].map(path=>new URL(path,base).href),
 ...wallpaperPreviews.keys(),
 ...wallpaperPreviews.values()
]);
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>
 cache.addAll([...cacheableShell,wallpaperUrl(wallpapers[0],'-720'),...new Set(wallpaperPreviews.values())])
)));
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
   const cached = await cache.match(url.href);
   const preview = wallpaperPreviews.get(url.href);
   return cached || (preview && await cache.match(preview)) || Response.error();
  }
 })());
});
