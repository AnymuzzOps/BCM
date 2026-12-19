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

const staticOrigin = 'https://anymuzzops.github.io';
const limitWindow = 10 * 60;
const duplicateWindow = 24 * 60 * 60;

function allowedOrigin(request) {
 const origin = request.headers.get('Origin');
 return origin === staticOrigin || origin === new URL(request.url).origin ? origin : null;
}

function cors(origin) {
 return {
  Vary:'Origin',
  ...(origin === staticOrigin ? {'Access-Control-Allow-Origin':origin} : {})
 };
}

export function onRequestOptions({request}) {
 const origin = allowedOrigin(request);
 if (!origin || request.headers.get('Access-Control-Request-Method') !== 'POST') {
  return json(403, {error:'origin'}, cors(null));
 }
 return new Response(null, {status:204, headers:{
  ...cors(origin),
  'Access-Control-Allow-Methods':'POST',
  'Access-Control-Allow-Headers':'Content-Type',
  'Access-Control-Max-Age':'600'
 }});
}

async function fingerprint(key, value) {
 const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function relay(url, payload) {
 const signal = AbortSignal.timeout(15000);
 let response = await fetch(url, {
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify(payload),
  redirect:'manual',
  signal
 });
 // Apps Script executes the POST before redirecting to the hosted JSON result.
 for (let redirects = 0; redirects < 3 && [301, 302, 303].includes(response.status); redirects++) {
  const location = response.headers.get('Location');
  if (!location) return false;
  const target = new URL(location, url);
  if (target.origin !== 'https://script.googleusercontent.com' ||
      target.pathname !== '/macros/echo' || target.username || target.password) return false;
  response = await fetch(target, {method:'GET', redirect:'manual', signal});
 }
 return response.ok && (await response.json())?.success === true;
}

export async function onRequestPost({env, request}) {
 const origin = allowedOrigin(request);
 const respond = (status, body) => json(status, body, cors(origin));
 if (!origin) return respond(403, {error:'origin'});
 // GitHub Pages cannot use the host-only Turnstile cookie from Cloudflare.
 if (origin !== staticOrigin && !await verified(request, env.TURNSTILE_SECRET_KEY)) {
  return respond(403, {error:'verification'});
 }
 if (!env.IDEAS_WEBHOOK_SECRET || !env.IDEAS_DB ||
     !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.IDEAS_WEBHOOK_URL ?? '')) {
  return respond(503, {error:'unavailable'});
 }
 const ip = request.headers.get('CF-Connecting-IP');
 if (!ip) return respond(503, {error:'unavailable'});
 if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') ?? '') ||
     Number(request.headers.get('Content-Length')) > maxBytes) return respond(400, {error:'invalid'});
 let input;
 try { input = await readSubmission(request); }
 catch { return respond(400, {error:'invalid'}); }
 if (!input || input.website !== '') return respond(400, {error:'invalid'});

 const submission = {};
 for (const [field, target, limit] of [
  ['name','nombre',100], ['email','correo',254], ['title','idea',120], ['description','descripcion',3000]
 ]) {
  const value = typeof input[field] === 'string' ? input[field].trim() : '';
  if (!value || value.length > limit) return respond(400, {error:'invalid'});
  submission[target] = value;
 }
 if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(submission.correo)) return respond(400, {error:'invalid'});

 try {
  const db = env.IDEAS_DB.withSession('first-primary');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.IDEAS_WEBHOOK_SECRET),
   {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const [id, sender] = await Promise.all([
   fingerprint(key, 'idea:' + JSON.stringify({...submission, correo:submission.correo.toLowerCase()})),
   fingerprint(key, 'ip:' + ip)
  ]);
  const now = Math.floor(Date.now() / 1000);
  const expiresBefore = now - duplicateWindow;
  const claim = db.prepare(`INSERT INTO idea_attempts (fingerprint, sender, created_at)
   SELECT ?, ?, ? WHERE (SELECT count(*) FROM idea_attempts WHERE sender = ? AND created_at > ?) < 3
   ON CONFLICT(fingerprint) DO UPDATE SET sender = excluded.sender, created_at = excluded.created_at, received = 0
   WHERE idea_attempts.created_at <= ? RETURNING fingerprint`);
  const claimed = await claim.bind(id, sender, now, sender, now - limitWindow, expiresBefore).first();
  if (!claimed) {
   const existing = await db.prepare('SELECT received FROM idea_attempts WHERE fingerprint = ? AND created_at > ?')
    .bind(id, expiresBefore).first();
   if (existing?.received === 1) return respond(200, {received:true});
   return existing ? respond(409, {error:'pending'}) : respond(429, {error:'rate'});
  }
  // Remove old records in bounded batches.
  await db.prepare('DELETE FROM idea_attempts WHERE fingerprint IN (SELECT fingerprint FROM idea_attempts WHERE created_at <= ? LIMIT 100)')
   .bind(expiresBefore).run();
  if (await relay(env.IDEAS_WEBHOOK_URL, {...submission, secret:env.IDEAS_WEBHOOK_SECRET})) {
   await db.prepare('UPDATE idea_attempts SET received = 1 WHERE fingerprint = ?').bind(id).run();
   return respond(200, {received:true});
  }
 } catch {}
 // The receiving script may have written the row before its response was lost.
 return respond(502, {error:'unavailable'});
}
