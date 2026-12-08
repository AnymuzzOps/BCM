import {action, json, sessionCookie, verified} from '../lib/turnstile.js';

export async function onRequestGet({env, request}) {
 if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) return json(503, {error:'unavailable'});
 if (await verified(request, env.TURNSTILE_SECRET_KEY)) return json(200, {verified:true});
 return json(200, {siteKey:env.TURNSTILE_SITE_KEY});
}

export async function onRequestPost({env, request}) {
 const url = new URL(request.url);
 if (request.headers.get('Origin') !== url.origin) return json(403, {error:'origin'});
 if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) return json(503, {error:'unavailable'});
 let token;
 try {
  if (Number(request.headers.get('Content-Length')) > 4096) return json(413, {error:'size'});
  // Bound the body even when Content-Length is absent.
  const reader = request.body?.getReader();
  if (!reader) return json(400, {error:'token'});
  let size = 0, body = '';
  const decoder = new TextDecoder();
  for (;;) {
   const {value, done} = await reader.read();
   if (done) break;
   size += value.byteLength;
   if (size > 4096) { await reader.cancel(); return json(413, {error:'size'}); }
   body += decoder.decode(value, {stream:true});
  }
  token = JSON.parse(body + decoder.decode())?.token;
 } catch { return json(400, {error:'token'}); }
 if (typeof token !== 'string' || !token || token.length > 2048) return json(400, {error:'token'});
 let result;
 try {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
   method:'POST',
   body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY, response:token}),
   signal:AbortSignal.timeout(6500)
  });
  if (!response.ok) return json(502, {error:'unavailable'});
  result = await response.json();
 } catch { return json(502, {error:'unavailable'}); }
 if (result?.success !== true || result.hostname !== url.hostname || result.action !== action) {
  return json(403, {error:'verification'});
 }
 return json(200, {verified:true}, {'Set-Cookie':await sessionCookie(url.hostname, env.TURNSTILE_SECRET_KEY)});
}
