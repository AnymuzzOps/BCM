import {json, verified} from './lib/turnstile.js';

const bootModule = '/js/turnstile-boot.js';
const projectImages = ['/images/myr-consultores.webp','/images/myr-portada.webp','/images/sushi-mark.svg','/images/sushi-desktop.webp','/images/sushi-mobile.webp','/images/aurea-mark.svg','/images/aurea-desktop.webp','/images/aurea-mobile.webp','/images/saltapark-mark.svg','/images/saltapark-desktop.webp','/images/saltapark-mobile.webp'];

export async function onRequest({env, request, next}) {
 let path;
 try {
  const url = new URL(request.url);
  path = new URL(decodeURIComponent(url.pathname), url.origin).pathname;
 } catch { return json(400, {error:'path'}); }
 if ((path.startsWith('/js/') && path !== bootModule) || projectImages.includes(path)) {
  if (!await verified(request, env.TURNSTILE_SECRET_KEY)) return json(403, {error:'verification_required'});
  const asset = await next();
  const headers = new Headers(asset.headers);
  headers.set('Cache-Control','private, no-store');
  return new Response(asset.body, {status:asset.status, headers});
 }
 if (path !== '/' && path !== '/index.html') return next();
 const shell = await next();
 if (!shell.ok || !shell.headers.get('Content-Type')?.includes('text/html')) return shell;
 const headers = new Headers(shell.headers);
 headers.set('Cache-Control','no-store');
 const response = new Response(shell.body, {status:shell.status, headers});
 return new HTMLRewriter().on('html', {
  element(html) { html.setAttribute('data-bcm-turnstile',''); }
 }).transform(response);
}
