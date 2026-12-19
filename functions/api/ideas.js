import { json, verified } from '../lib/turnstile.js';

const maxBytes = 16 * 1024;

async function readSubmission(request) {
 const reader = request.body?.getReader();
 if (!reader) return null;
 const decoder = new TextDecoder();
 let size = 0, body = '';
 for (;;) {
  const {value, done} = await reader.read();
  if (done) break;
  size += value.byteLength;
  if (size > maxBytes) {
   await reader.cancel();
   return null;
  }
  body += decoder.decode(value, {stream:true});
 }
 return JSON.parse(body + decoder.decode());
}

export async function onRequestPost({env, request}) {
 const url = new URL(request.url);
 if (request.headers.get('Origin') !== url.origin) return json(403, {error:'origin'});
 if (!await verified(request, env.TURNSTILE_SECRET_KEY)) return json(403, {error:'verification'});
 if (!env.IDEAS_WEBHOOK_SECRET ||
     !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.IDEAS_APPS_SCRIPT_URL ?? '')) {
  return json(503, {error:'unavailable'});
 }
 if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') ?? '') ||
     Number(request.headers.get('Content-Length')) > maxBytes) return json(400, {error:'invalid'});
 let input;
 try { input = await readSubmission(request); }
 catch { return json(400, {error:'invalid'}); }
 if (!input || input.website !== '' ||
     !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.id)) {
  return json(400, {error:'invalid'});
 }
 const submission = {id:input.id};
 for (const [key, limit] of Object.entries({name:100, email:254, title:120, description:3000})) {
  const value = typeof input[key] === 'string' ? input[key].trim() : '';
  if (!value || value.length > limit) return json(400, {error:'invalid'});
  submission[key] = value;
 }
 if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(submission.email)) return json(400, {error:'invalid'});

 // The verified session nonce groups retries without forwarding the cookie or storing the visitor's IP.
 const session = request.headers.get('Cookie').match(/(?:^|;\s*)__Host-bcm-verified=\d{10}\.([a-f0-9-]{36})\./)[1];
 try {
  const upstream = await fetch(env.IDEAS_APPS_SCRIPT_URL, {
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...submission, session, secret:env.IDEAS_WEBHOOK_SECRET}),
   signal:AbortSignal.timeout(15000)
  });
  if (upstream.ok) {
   const result = await upstream.json();
   if (result.received === true && result.id === submission.id) return json(200, {received:true});
   if (result.error === 'rate') return json(429, {error:'rate'});
  }
 } catch {}
 return json(502, {error:'unavailable'});
}
