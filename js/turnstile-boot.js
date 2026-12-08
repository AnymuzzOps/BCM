const root = document.documentElement;
const boot = document.querySelector('.boot');
const widget = document.querySelector('#boot-turnstile');
const message = document.querySelector('#boot-verification');
const failure = document.querySelector('#lock-verification');
const endpoint = new URL('../api/turnstile', import.meta.url);
const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

async function request(signal, token) {
 const response = await fetch(endpoint, {
  signal, cache:'no-store', credentials:'same-origin',
  ...(token && {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({token})})
 });
 if (!response.ok) throw new Error('Turnstile');
 return response.json();
}

function loadWidget(signal) {
 if (window.turnstile) return Promise.resolve(window.turnstile);
 return new Promise((resolve, reject) => {
  const script = document.createElement('script');
  const abort = () => {
   script.remove();
   reject(signal.reason);
  };
  const finish = (value, error) => {
   signal.removeEventListener('abort', abort);
   if (error) { script.remove(); reject(error); }
   else resolve(value);
  };
  script.src = scriptUrl;
  script.async = true;
  script.onload = () => finish(window.turnstile, window.turnstile ? null : new Error('Turnstile'));
  script.onerror = () => finish(null, new Error('Turnstile'));
  signal.addEventListener('abort', abort, {once:true});
  document.head.append(script);
 });
}

async function challenge(sitekey, signal) {
 let instance, api;
 try {
  const token = await new Promise((resolve, reject) => {
   signal.addEventListener('abort', () => reject(signal.reason), {once:true});
   loadWidget(signal).then(turnstile => {
    if (signal.aborted) return;
    api = turnstile;
    widget.hidden = false;
    instance = api.render(widget, {
     sitekey, action:'bcm_boot', theme:'dark', size:widget.clientWidth >= 300 ? 'flexible' : 'compact',
     appearance:'always', execution:'render', retry:'never', 'response-field':false,
     callback:resolve, 'error-callback':reject, 'expired-callback':reject, 'timeout-callback':reject
    });
   }).catch(reject);
  });
  const result = await request(signal, token);
  if (result.verified !== true) throw new Error('Turnstile');
 } finally {
  if (instance !== undefined) api.remove(instance);
  widget.hidden = true;
 }
}

async function start() {
 const alreadyBooting = root.classList.contains('booting');
 const signal = AbortSignal.timeout(18000);
 failure.hidden = true;
 root.classList.add('booting','boot-verifying');
 message.textContent = '';
 try {
  const session = await request(signal);
  if (session.verified === true) {
   if (!alreadyBooting) root.classList.remove('booting');
  } else {
   if (!session.siteKey) throw new Error('Turnstile');
   await challenge(session.siteKey, signal);
   message.textContent = 'Verificación de seguridad exitosa';
  }
  root.classList.remove('boot-verifying');
  await import('./app.js');
 } catch {
  root.classList.remove('booting','boot-verifying');
  boot.classList.remove('boot-ready');
  failure.hidden = false;
  failure.querySelector('button').focus();
 }
}

failure.querySelector('button').addEventListener('click', start);
start();
