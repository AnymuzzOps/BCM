import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {onRequestOptions, onRequestPost} from '../functions/api/ideas.js';
import {sessionCookie} from '../functions/lib/turnstile.js';

const host = 'https://ia-bcm.pages.dev';
const github = 'https://anymuzzops.github.io';
const proposal = {name:'Ana', email:'ana@example.org', title:'Proyecto', description:'Una idea', website:''};
const schema = readFileSync(new URL('../scripts/sql/ideas.sql', import.meta.url), 'utf8');

function fixture() {
 const database = new DatabaseSync(':memory:');
 database.exec(schema);
 const IDEAS_DB = {withSession:() => ({prepare(sql) {
  const statement = database.prepare(sql);
  return {bind(...args) {
   return {first:async () => statement.get(...args) ?? null, run:async () => statement.run(...args)};
  }};
 }})};
 const env = {IDEAS_DB, IDEAS_WEBHOOK_URL:'https://script.google.com/macros/s/deployment/exec',
  IDEAS_WEBHOOK_SECRET:'fixture only', TURNSTILE_SECRET_KEY:'fixture turnstile'};
 const post = (body = proposal, headers = {}) => onRequestPost({env, request:new Request(host + '/api/ideas', {
  method:'POST',
  headers:{Origin:github,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.2',...headers},
  body:JSON.stringify(body)
 })});
 return {post, env};
}

test('CORS restringido, campos válidos y sesión local de Turnstile', async t => {
 const {post, env} = fixture();
 t.mock.method(globalThis, 'fetch', async () => Response.json({success:true}));
 const preflight = onRequestOptions({request:new Request(host + '/api/ideas', {
  method:'OPTIONS',headers:{Origin:github,'Access-Control-Request-Method':'POST'}
 })});
 assert.equal(preflight.status,204);
 assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),github);
 assert.equal(preflight.headers.has('Access-Control-Allow-Credentials'),false);
 const blocked = await post(proposal,{Origin:'https://foreign.example'});
 assert.equal(blocked.status,403);
 assert.equal(blocked.headers.has('Access-Control-Allow-Origin'),false);
 assert.equal((await post({...proposal,website:'spam'})).status,400);
 assert.equal((await post({...proposal,email:'bad'})).status,400);
 assert.equal((await post(proposal,{Origin:host})).status,403);
 const cookie = (await sessionCookie(new URL(host).hostname,env.TURNSTILE_SECRET_KEY)).split(';')[0];
 assert.equal((await post(proposal,{Origin:host,Cookie:cookie})).status,200);
});

test('POST exacto, redirección GET sin secreto y deduplicación concurrente', async t => {
 const {post, env} = fixture();
 let release, signalStart;
 const started = new Promise(resolve => {signalStart=resolve});
 const ready = new Promise(resolve => {release=resolve});
 const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
  if (options.method === 'POST') {
   assert.equal(url,env.IDEAS_WEBHOOK_URL);
   assert.deepEqual(JSON.parse(options.body),{
    nombre:'Ana',correo:'ana@example.org',idea:'Proyecto',descripcion:'Una idea',secret:env.IDEAS_WEBHOOK_SECRET
   });
   signalStart();
   await ready;
   return new Response(null,{status:302,headers:{Location:'https://script.googleusercontent.com/macros/echo?key=example'}});
  }
  assert.equal(new URL(url).origin,'https://script.googleusercontent.com');
  assert.equal(options.method,'GET');
  assert.equal(options.body,undefined);
  return Response.json({success:true});
 });
 const first = post();
 await started;
 try { assert.equal((await post()).status,409); }
 finally { release(); }
 assert.deepEqual(await (await first).json(),{received:true});
 assert.deepEqual(await (await post()).json(),{received:true});
 assert.equal(fetch.mock.callCount(),2);
});

test('la respuesta ambigua no confirma ni reenvía y el límite opera aun sin cookies', async t => {
 const {post} = fixture();
 const fetch = t.mock.method(globalThis,'fetch',async () => Response.json({success:'true'}));
 assert.equal((await post()).status,502);
 assert.equal((await post()).status,409);
 assert.equal((await post({...proposal,title:'Segundo'})).status,502);
 assert.equal((await post({...proposal,title:'Tercero'})).status,502);
 assert.equal((await post({...proposal,title:'Cuarto'})).status,429);
 assert.equal(fetch.mock.callCount(),3);
});

test('no sigue una redirección no autorizada ni reenvía el POST', async t => {
 for (const [status, location] of [[302,'https://foreign.example/macros/echo'],[307,'https://script.googleusercontent.com/macros/echo']]) {
  const {post} = fixture();
  const fetch = t.mock.method(globalThis,'fetch',async () => new Response(null,{status,headers:{Location:location}}));
  assert.equal((await post()).status,502);
  assert.equal(fetch.mock.callCount(),1);
  fetch.mock.restore();
 }
});
