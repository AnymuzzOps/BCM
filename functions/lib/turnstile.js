const cookieName = '__Host-bcm-verified';
const sessionLength = 12 * 60 * 60;
const encoder = new TextEncoder();

export const action = 'bcm_boot';

function signatureKey(secret) {
 return crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC', hash:'SHA-256'}, false, ['sign','verify']);
}

function encode(bytes) {
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}

export function json(status, body, headers = {}) {
 return Response.json(body, {status, headers:{'Cache-Control':'no-store', ...headers}});
}

export async function sessionCookie(host, secret) {
 const expires = Math.floor(Date.now() / 1000) + sessionLength;
 const payload = expires + '.' + crypto.randomUUID();
 const signature = await crypto.subtle.sign('HMAC', await signatureKey(secret), encoder.encode('bcm-turnstile:v1:' + host + ':' + payload));
 return cookieName + '=' + payload + '.' + encode(new Uint8Array(signature)) +
  '; Path=/; Max-Age=' + sessionLength + '; Secure; HttpOnly; SameSite=Lax';
}

export async function verified(request, secret) {
 if (!secret) return false;
 const cookie = request.headers.get('Cookie')?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName + '='));
 const parts = cookie?.slice(cookieName.length + 1).match(/^(\d{10})\.([0-9a-f-]{36})\.([A-Za-z0-9_-]{43})$/);
 if (!parts || Number(parts[1]) <= Date.now() / 1000) return false;
 const [, expires, nonce, signature] = parts;
 const host = new URL(request.url).hostname;
 const bytes = Uint8Array.from(atob(signature.replaceAll('-','+').replaceAll('_','/') + '='), char => char.charCodeAt(0));
 return crypto.subtle.verify('HMAC', await signatureKey(secret), bytes,
  encoder.encode('bcm-turnstile:v1:' + host + ':' + expires + '.' + nonce));
}
