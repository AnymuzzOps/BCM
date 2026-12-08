import { createNews, newsView } from './news.js';
import { createWeather, weatherView } from './weather.js';
import { createArcade } from './arcade.js';
import { updateCities, worldClock, paintClock as repaintClock } from './world-clock.js';
import { createLayout } from './layout.js';
import { additions, projects, createClock, instagramProfile } from './apps.js';
import { clamp, elastic, spring, track } from './gestures.js';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const boot=document.documentElement.classList.contains('booting') ? $('.boot') : null;
if(boot) $('.boot-status',boot).textContent='Preparando el sistema…';
const scr=$('#scr'),home=$('#home'),dock=$('#dock'),lock=$('#lock'),MR=projects.find(project=>project.app==='mr').url;
const WALLPAPERS=['Midnight Horizon','Titanium Architecture','Dark Prism','Eclipse','Pearl','Aurora'];
const SHOTS=["./images/myr-consultores.webp"];
const P={proyectos:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
'sobre-mi':'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',servicios:'<path d="M4 7h16M4 12h16M4 17h10"/>',
contacto:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="m4 8 8 6 8-6"/>',navegador:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
archivos:'<path d="M3.5 8a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
ajustes:'<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>'};
const N={proyectos:'Proyectos',mr:'M&amp;R','sobre-mi':'Sobre mí',servicios:'Servicios',contacto:'Contacto',navegador:'Navegador',archivos:'Archivos',ajustes:'Ajustes'};
const K={mr:'consultores proyecto myr',proyectos:'trabajos web',servicios:'areas landing tienda',contacto:'correo mensaje',navegador:'web internet',archivos:'documentos',ajustes:'configuracion fondo brillo',['sobre-mi']:'about benjamin'};
const G=['mr','sobre-mi','servicios','archivos','ajustes',...Object.keys(additions).filter(id=>id!=='instagram'),'navegador','contacto','proyectos','noticias','clima'],APPS=[...G,'instagram'];
for(const [id,[name,icon]] of Object.entries(additions)){N[id]=name;P[id]=icon;K[id]=name}
N.noticias='Noticias';K.noticias='actualidad prensa';
P.noticias='<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>';
N.clima='Clima';K.clima='tiempo pronóstico meteorología';
P.clima='<circle cx="9" cy="8" r="4" fill="#ffda68" stroke="none"/><path fill="#fff" stroke="none" d="M8 19a3.4 3.4 0 1 1 .1-6.8 5 5 0 0 1 9-1.4A4.2 4.2 0 0 1 17.8 19Z"/>';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),plain=id=>N[id].replace('&amp;','&');
const tile=id=>id==='mr'?'<i class="glass tl" data-app="mr">M&amp;R</i>':`<i class="glass tl${id==='instagram'?' instagram-mark':''}" data-app="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id]}</svg></i>`;
const contactShortcuts=`<button class="ic" data-open="instagram" aria-label="Instagram">${tile('instagram')}</button>`+[
 ['LinkedIn','https://www.linkedin.com/in/benjam%C3%ADn-corrales?utm_source=share_via&amp;utm_content=profile&amp;utm_medium=member_ios','linkedin-mark',
  '<path fill="#fff" d="M4 9h3.6v11H4Zm1.8-5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.5v1.5A4 4 0 0 1 17 8.7c3 0 4 1.7 4 4.6V20h-3.6v-6c0-1.5-.5-2.2-1.7-2.2-1.3 0-2.1.9-2.1 2.4V20H10Z"/>'],
 ['Gmail','mailto:benjamincorrales20@gmail.com','gmail-mark',
  '<path fill="#4285f4" d="M2 7.8 5.8 10.6V19H3.2A1.2 1.2 0 0 1 2 17.8Z"/><path fill="#34a853" d="m18.2 10.6 3.8-2.8v10a1.2 1.2 0 0 1-1.2 1.2h-2.6Z"/><path fill="#ea4335" d="M5.8 5.5 12 10.1l6.2-4.6v5.1L12 15.2l-6.2-4.6Z"/><path fill="#fbbc04" d="m18.2 5.5 1.5-1.1A1.45 1.45 0 0 1 22 5.6v2.2l-3.8 2.8Z"/><path fill="#c5221f" d="M2 5.6a1.45 1.45 0 0 1 2.3-1.2l1.5 1.1v5.1L2 7.8Z"/>'],
 ['WhatsApp','https://wa.me/56984643518','whatsapp-mark',
  '<path d="M20.5 11.7a8.5 8.5 0 0 1-12.7 7.4L3.5 20.3l1.2-4.2A8.5 8.5 0 1 1 20.5 11.7Z" fill="none" stroke="#fff" stroke-width="1.65" stroke-linejoin="round"/><path fill="#fff" d="M8.3 7.1c.3-.2.8-.3 1 .1l1 2c.1.3 0 .5-.3.8l-.5.6c.7 1.5 1.9 2.7 3.5 3.3l.6-.8c.2-.3.5-.4.8-.2l2 1c.3.2.2.7 0 1.1-.5 1-1.6 1.4-2.6 1.2-3-.6-6.1-3.5-6.6-6.3-.2-1.1.2-2.2 1.1-2.8Z"/>']
].map(([name,href,mark,logo])=>`<a class="ic" href="${href}" aria-label="${name}"${name!=='Gmail'?' target="_blank" rel="noopener noreferrer"':''}><i class="glass tl ${mark}"><svg viewBox="0 0 24 24" aria-hidden="true">${logo}</svg></i></a>`).join('');
const S=[['Páginas corporativas','Sitios diseñados para presentar empresas, servicios y canales de contacto de forma clara y profesional.'],['Landing pages','Páginas enfocadas en comunicar una propuesta específica y dirigir la atención hacia una acción concreta.'],['Tiendas online','Espacios pensados para mostrar productos y facilitar procesos de compra digitales.'],['Portafolios profesionales','Sitios creados para mostrar proyectos, identidad y experiencia de una persona o marca.']];
const ABOUT='Soy Benjamín Corrales Mira, apasionado por el desarrollo web y la creación de soluciones digitales. Mi objetivo es ayudar a negocios y profesionales a construir una presencia online moderna, atractiva y funcional.';
const F={perfil:['Perfil.txt','Benjamín Corrales Mira\nDesarrollo web\n\n'+ABOUT],areas:['Áreas de trabajo.txt',S.map(s=>s.join('\n')).join('\n\n')]};
const ST={lite:false,torch:false,br:100},eggs=new Set();let cur=null,rec=[],view={},last=0;
const row=(k,t,s)=>`<button class="row" data-view="${k}"><span><b>${t}</b><small>${s}</small></span><em>›</em></button>`;
const V={
proyectos:()=>`<h2>Proyectos</h2><p class="mu">Trabajos web reales. El portafolio sigue creciendo.</p>${projects.map(project=>{
 const info=`<span><b>${project.name}</b><small>${project.summary}</small></span><em>›</em>`;
 return project.app
  ? `<button class="row" data-open="${project.app}">${tile(project.app)}${info}</button>`
  : `<a class="row project-link" href="${project.url}" target="_blank" rel="noopener noreferrer">${info}</a>`;
}).join('')}<div class="row off">Pronto se sumarán nuevos proyectos.</div>`,
mr:()=>`<div class="url">myrconsultores.cl</div><h2>M&amp;R Consultores</h2><div class="tabs"><button class="on" data-tab="v">Vista</button><button data-tab="i">Información</button></div>
<div data-pane="v"><div class="pv" id="pv" tabindex="0" role="region" aria-label="Captura desplazable del proyecto">${SHOTS.length?SHOTS.map(s=>`<img alt="Captura completa de M&amp;R Consultores" width="1895" height="6637" decoding="async" src="${s}">`).join(''):'<div class="shot">Aquí irá una captura real desplazable de myrconsultores.cl. Todavía no hay una cargada.</div>'}</div><a class="btn pri" href="${MR}" target="_blank" rel="noopener">Sitio original ↗</a></div>
<div data-pane="i" hidden><p>Sitio web corporativo desarrollado para una empresa de asesoría contable, tributaria y laboral, con un diseño profesional, navegación intuitiva y acceso a sus servicios.</p><button class="btn" data-copy="mr">Copiar enlace a este proyecto</button></div>`,
'sobre-mi':()=>`<div class="av glass">B</div><h2>Benjamín Corrales Mira</h2><p class="mu">Desarrollo web</p><p>${ABOUT}</p>`,
servicios:()=>`<h2>Servicios</h2><p class="mu">Tipos de sitios web que he desarrollado o que forman parte de mi enfoque de trabajo.</p>${S.map(([t,d])=>`<details class="row"><summary><b>${t}</b></summary><p class="mu">${d}</p></details>`).join('')}`,
contacto:()=>`<h2>Contacto</h2><p>Canales de contacto disponibles próximamente.</p><button class="btn pri" data-copy="">Copiar enlace de BCM OS</button><button class="btn" data-share>Compartir</button>`,
navegador:()=>`<form class="bar" data-url><input id="u" inputmode="url" placeholder="Ingresa una dirección" aria-label="Dirección"><button class="btn pri" style="margin:0">Ir</button></form><div id="bw"><h3>Favoritos</h3><button class="row" data-live="${MR}"><span><b>M&amp;R Consultores</b><small>myrconsultores.cl</small></span></button><button class="row" data-open="proyectos"><span><b>Portafolio actual</b><small>Abrir Proyectos en BCM OS</small></span></button></div>`,
archivos:v=>v==='p'?`<h2>Proyectos</h2><button class="row" data-open="mr">${tile('mr')}<span><b>M&amp;R Consultores.url</b><small>Abrir en BCM OS</small></span></button>`:F[v]?`<h2>${F[v][0]}</h2><pre>${F[v][1]}</pre>`:`<h2>Archivos</h2>${row('p','Proyectos','Carpeta')}${row('perfil','Perfil.txt','Documento')}${row('areas','Áreas de trabajo.txt','Documento')}`,
ajustes:()=>`<h2>Ajustes</h2><p class="mu">Fondo de pantalla</p><div class="sws">${WALLPAPERS.map((name,i)=>`<button data-wp="${i}" aria-label="${name}" title="${name}"></button>`).join('')}</div>
<button class="row" data-t="lite" aria-pressed="false"><span><b>Modo ligero</b><small>Menos efectos y animaciones</small></span><em class="onoff"></em></button>
<label class="row"><b>Brillo</b><input type="range" min="30" max="100" data-br aria-label="Brillo"></label>
<button class="row" data-ver><span><b>Acerca de BCM OS</b><small>Versión 1.1</small></span></button>
<div class="row"><span><b>Descubrimientos</b><small id="eg">${eggs.size} de 3</small></span></div>
<div class="row"><span><b>Atajos</b><small>H inicio · R recientes · / buscar · N notificaciones · C control · Esc atrás</small></span></div>${layout.controls()}`};
for(const [id,[,,renderApp]] of Object.entries(additions))V[id]=renderApp;
V.noticias=newsView;V.clima=weatherView;
const clock=createClock(say),arcade=createArcade(),news=createNews(),weather=createWeather($('#weather-widget'));
let clockVisible=false;
/* utilidades */
const island=$('#island');
let activity='';
island.addEventListener('click',()=>{
 if(!activity)return;
 const expanded=island.getAttribute('aria-expanded')==='true';
 island.setAttribute('aria-expanded',String(!expanded));
 island.textContent=expanded?'':activity;
});
function say(m){activity=m;island.dataset.activity='';island.removeAttribute('aria-disabled');island.tabIndex=0;island.setAttribute('aria-expanded','false');island.textContent='';const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>t.classList.remove('on'),2400)}
function egg(k,m){if(eggs.has(k))return;eggs.add(k);say(m);const e=$('#eg');if(e)e.textContent=eggs.size+' de 3';if(k==='cine'){scr.classList.add('cine');setTimeout(()=>scr.classList.remove('cine'),3500)}if(k==='lock')$('#lt').classList.add('sh');persist()}
const link=id=>location.href.split('#')[0]+(id?'#'+id:'');
function copy(id){const u=link(id);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>say('Enlace copiado'),()=>say(u))}
let readingHistory=false;
function sh(id){if(readingHistory||location.hash===(id?'#'+id:''))return;history.pushState(null,'',link(id))}
function fromHash(){readingHistory=true;try{const id=location.hash.slice(1);if(APPS.includes(id)){if(id!==cur)openApp(id)}else if(cur)goHome()}finally{readingHistory=false}}
function persist(){try{localStorage.setItem('bcm.os.preferences',JSON.stringify({wp:+scr.dataset.wp,br:ST.br,lite:ST.lite,eggs:[...eggs]}))}catch{}}
function sync(){const c=n=>scr.classList.contains(n),lk=c('lk'),ov=c('sr-on')||c('sw-on')||c('p-np')||c('p-cc');
 lock.inert=!lk;island.inert=lk;home.inert=dock.inert=$('#pill').inert=lk||!!cur||ov;$('#srch').inert=!c('sr-on');$('#sw').inert=!c('sw-on');$('#np').inert=!c('p-np');$('#cc').inert=!c('p-cc');
 APPS.forEach(i=>{$('#a-'+i).inert=cur!==i||ov||lk});$$('.sb button').forEach(b=>b.inert=lk);$('#hb').inert=lk;document.body.classList.toggle('lite',ST.lite);scr.classList.toggle('torch',ST.torch);$('#dim').style.opacity=(100-ST.br)/100;
 $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',!!ST[b.dataset.t]));$$('[data-wp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wp===scr.dataset.wp));$$('[data-br]').forEach(i=>i.value=ST.br);
 const visible=cur==='reloj'&&!ov&&!lk&&!document.hidden;
 if(visible!==clockVisible){clockVisible=visible;clock.watch(visible?$('#a-reloj .sc'):null)}
 const foreground=!ov&&!lk&&!document.hidden;
 arcade.watch(cur==='juegos'&&foreground?$('#a-juegos .sc'):null);
 news.watch(cur==='noticias'&&foreground?$('#a-noticias .sc'):null);
 weather.watch(cur==='clima'&&foreground?$('#a-clima .sc'):null,!lk&&!document.hidden);
}
function restoreFocus(){(cur?$('#a-'+cur+' .sc'):$('#pill')).focus({preventScroll:true})}
function closeAll(){cancelPanelMotion();['sr-on','sw-on','p-np','p-cc'].forEach(n=>scr.classList.remove(n))}
function unlock(){try{sessionStorage.setItem('bcm.unlocked','1')}catch{}scr.classList.remove('lk');sync();home.focus({preventScroll:true})}
function render(id,v){const a=$('#a-'+id),s=$('.sc',a);view[id]=v||'';s.innerHTML=(v&&id!=='juegos'?'<button class="bk" data-back>‹ Atrás</button>':'')+V[id](v||'');s.scrollTop=0;sync()}
function closeApp(){if(!cur)return;const a=$('#a-'+cur);
 const icon=$('#grid [data-open="'+cur+'"],#dock [data-open="'+cur+'"]');
 if(icon){
  const from=icon.getBoundingClientRect(),screen=scr.getBoundingClientRect();
  a.style.transformOrigin=`${from.left+from.width/2-screen.left}px ${from.top+from.height/2-screen.top}px`;
 }a.classList.remove('open');cur=null;scr.classList.remove('inapp');sh('');sync()}
function openApp(id,el){if(!APPS.includes(id))return;closeAll();unlock();const a=$('#a-'+id);
 if(!a.dataset.r){render(id);a.dataset.r=1}
 if(cur&&cur!==id)$('#a-'+cur).classList.remove('open');
 rec=[id,...rec.filter(x=>x!==id)];const s=scr.getBoundingClientRect(),r=(el&&el.isConnected?el:home).getBoundingClientRect();
 a.style.transformOrigin=el?`${r.left+r.width/2-s.left}px ${r.top+r.height/2-s.top}px`:'50% 85%';
 a.getBoundingClientRect();a.classList.add('open');scr.classList.add('inapp');cur=id;sh(id);sync();$('.sc',a).focus({preventScroll:true})}
function goHome(){closeAll();closeApp();sync();$('#pill').focus({preventScroll:true})}
function kill(id){rec=rec.filter(x=>x!==id);const a=$('#a-'+id);delete a.dataset.r;if(cur===id)closeApp();switchOpen()}
function switchOpen(){
 closeAll();if(cur)closeApp();
 const cards=$('#cards');cards.replaceChildren();
 for(const id of rec){
  const card=document.createElement('div');card.className='cd';card.tabIndex=0;card.dataset.card=id;card.setAttribute('role','group');card.setAttribute('aria-label',plain(id));
  const launch=document.createElement('button');launch.className='recent-open';launch.dataset.open=id;
  launch.innerHTML=tile(id)+'<strong>'+N[id]+'</strong>';
  const source=$('#a-'+id+' .sc'),excerpt=document.createElement('span');
  excerpt.textContent=source.querySelector('h2')?.textContent||plain(id);
  const copy=document.createElement('small');
  copy.textContent=(source.querySelector('p,.url,pre')?.textContent||'').trim().slice(0,130);
  if(id==='mr'||id==='proyectos'){const image=document.createElement('img');image.src='./images/myr-portada.webp';image.alt='';launch.append(image)}
  launch.append(excerpt,copy);
  const close=document.createElement('button');close.className='x';close.dataset.kill=id;close.textContent='✕';close.setAttribute('aria-label','Cerrar '+plain(id));
  card.append(launch,close);cards.append(card);
 }
 if(!rec.length)cards.innerHTML='<p class="mu c">Sin aplicaciones recientes</p>';
 cards.scrollLeft=0;scr.classList.add('sw-on');sync();$('#sw').focus({preventScroll:true});
}
function pan(id){animatePanel(id)}
function fill(q){const m=APPS.filter(i=>norm(plain(i)+' '+K[i]).includes(q));$('#res').innerHTML=m.map(i=>`<button class="row" data-open="${i}">${tile(i)}<b>${N[i]}</b></button>`).join('')||'<p class="mu">Sin resultados</p>'}
function srch(){closeAll();scr.classList.add('sr-on');$('#q').value='';fill('');sync();setTimeout(()=>$('#q').focus(),60)}
// Cross-origin frame failures cannot be detected reliably. Keep the external route visible.
function live(box, address, embed=false){
 const url=new URL(address);
 if(!['http:','https:'].includes(url.protocol))return say('Dirección no válida');
 const own=new URL('.',location.href);
 if(url.origin===own.origin)return say('Abre esta página desde BCM OS');
 box.replaceChildren();
 if(url.hostname.replace(/^www\./,'')==='myrconsultores.cl'){
  const preview=document.createElement('button');preview.className='btn';preview.dataset.open='mr';preview.textContent='Ver captura de M&R';box.append(preview);
 }else if(embed && url.protocol==='https:'){
  const frame=document.createElement('iframe');frame.className='fr';frame.title='Vista en vivo';frame.sandbox='allow-scripts';frame.referrerPolicy='no-referrer';frame.src=url.href;box.append(frame);
  const help=document.createElement('p');help.className='mu';help.textContent='Si el sitio restringe la vista integrada, puedes abrirlo fuera de BCM OS.';box.append(help);
 }else if(url.protocol==='https:'){
  const preview=document.createElement('button');preview.className='btn';preview.textContent='Intentar vista integrada';preview.onclick=()=>live(box,url.href,true);box.append(preview);
 }
 const external=document.createElement('a');external.className='btn pri';external.href=url.href;external.target='_blank';external.rel='noopener noreferrer';external.textContent='Abrir sitio original ↗';box.append(external);
}
document.addEventListener('visibilitychange',sync);
/* gestos */
function drag(el,up,cap=true){
 let start;
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||start)return;
  start={id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target};
  if(cap&&(!e.target.closest('button')||el.matches('button'))&&el.setPointerCapture)el.setPointerCapture(e.pointerId);
 });
 el.addEventListener('pointerup',e=>{
  if(start?.id!==e.pointerId)return;
  const point=start;start=null;
  up(e.clientX-point.x,e.clientY-point.y,point.target);
 });
 for(const type of ['pointercancel','lostpointercapture','pointerleave'])el.addEventListener(type,e=>{
  if(start?.id===e.pointerId&&!el.hasPointerCapture(e.pointerId))start=null;
  if(type==='pointercancel'&&start?.id===e.pointerId)start=null;
 });
}
let lc=0,lt;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const immediate = () => ST.lite || reduced.matches;
let lockOffset = 0, stopLock = () => {}, panelMotion = null;

function paintLock(value, height) {
 lockOffset=value;
 const progress=clamp(value/height,0,1);
 scr.classList.add('lock-motion');
 lock.style.transform=`translate3d(0,${-value}px,0)`;
 scr.style.setProperty('--unlock',progress);
}
function settleLock(open,height,velocity=0) {
 stopLock=spring(lockOffset,open?height:0,velocity,v=>paintLock(v,height),()=>{
  if(open)unlock();
  scr.classList.remove('lock-motion');lock.style.removeProperty('transform');
  scr.style.removeProperty('--unlock');lockOffset=0;
 },immediate());
}
track(lock,{
 prepare(event){
  if(event.target.closest('button'))return false;
  stopLock();
  return {start:lockOffset,height:scr.clientHeight,clock:!!event.target.closest('.lt')};
 },
 move({delta,context}){paintLock(elastic(context.start-delta,context.height),context.height)},
 end({context,intent,velocity},canceled){
  if(!intent&&!canceled&&context.clock){
   clearTimeout(lt);if(++lc>=3){lc=0;egg('lock','Descubrimiento: reloj de plata')}
   lt=setTimeout(()=>lc=0,900);
  }
  if(intent||lockOffset)settleLock(!canceled&&(lockOffset>=context.height*.35||(lockOffset>30&&velocity<-.65)),context.height,-velocity);
 },
});

function paintPanel(state,value){
 state.value=value;
 const progress=clamp(value/state.height,0,1);
 state.panel.style.transform=`translate3d(0,${value-state.height}px,0)`;
 scr.style.setProperty('--panel-progress',progress);
}
function finishPanel(state,open,velocity=0){
 state.stop=spring(state.value,open?state.height:0,velocity,value=>paintPanel(state,value),()=>{
  scr.classList.toggle('p-'+state.id,open);
  state.panel.style.removeProperty('transform');
  scr.classList.remove('panel-motion');
  scr.style.removeProperty('--panel-progress');
  panelMotion=null;sync();
  if(open)state.panel.focus({preventScroll:true});else restoreFocus();
 },immediate());
}
function cancelPanelMotion(){
 if(!panelMotion)return;
 panelMotion.stop?.();
 panelMotion.panel.style.removeProperty('transform');
 scr.classList.remove('panel-motion');
 scr.style.removeProperty('--panel-progress');
 panelMotion=null;
}
function preparePanel(id){
 if(panelMotion?.id===id){panelMotion.stop?.();return {...panelMotion,start:panelMotion.value}}
 const opened=scr.classList.contains('p-'+id);
 if(!opened)closeAll();
 const panel=$('#'+id), height=panel.offsetHeight;
 return {id,panel,height,start:opened?height:0,value:opened?height:0,opened};
}
function animatePanel(id){
 const existing=panelMotion?.id===id;
 const state=preparePanel(id);
 if(!existing)state.opened=!state.value;
 panelMotion=state;scr.classList.add('panel-motion');
 finishPanel(state,existing?state.value<state.height*.5:state.opened);
}
for(const [trigger,id,handle] of [['b1','np','g1'],['b2','cc','g2']]){
 const bind=element=>track(element,{
  prepare:()=>preparePanel(id),
  move({context,delta}){
   panelMotion=context;scr.classList.add('panel-motion');
   paintPanel(context,elastic(context.start+delta,context.height));
  },
  end({context,intent,velocity,delta=0},canceled){
   if(!intent&&!canceled){animatePanel(id);return}
   if(!panelMotion)return;
   finishPanel(context,canceled?context.opened:context.value+(Math.abs(delta)>36?velocity*110:0)>context.height*.46,velocity);
  },
 });
 bind($('#'+trigger));bind($('#'+handle));bind($('#'+id+' [data-panel-handle]'));
 $('#'+trigger).addEventListener('click',e=>{if(e.detail===0)animatePanel(id)});
}
const bar=$('#hb');
let lastBarTap=0;
track(bar,{
 prepare:()=>({started:performance.now(),app:cur?$('#a-'+cur):null}),
 move({axis,delta,context}){
  if(axis==='y'&&context.app){
   const progress=clamp(-delta/250,0,1);
   context.app.classList.add('app-peek');
   context.app.style.setProperty('--app-peek',progress);
  }
 },
 end({axis,delta=0,context,intent},canceled){
  context.app?.classList.remove('app-peek');
  context.app?.style.removeProperty('--app-peek');
  if(canceled)return;
  if(axis==='x'&&Math.abs(delta)>42&&rec.length>1){
   const order=[...rec], index=Math.max(0,order.indexOf(cur));
   const next=order[(index+(delta<0?1:order.length-1))%order.length];openApp(next);rec=order;return;
  }
  if(axis==='y'&&delta<-25){
   if(delta<-130||(delta<-42&&performance.now()-context.started>420))switchOpen();else goHome();
  }else if(!intent){
   const now=performance.now();if(now-lastBarTap<320)switchOpen();else goHome();lastBarTap=now;
  }
 },
},'both');
$('#hb').addEventListener('click',e=>{if(e.detail===0)goHome()});
drag(home,(dx,dy,target)=>{if(!target.closest('.ic')&&!$('#grid').hasAttribute('data-editing')&&dy>70&&Math.abs(dx)<60)srch()},0);
const cards=$('#cards');
let cardMotion;
track(cards,{
 prepare(e){
  const card=e.target.closest('[data-card]');
  if(!card||e.target.closest('[data-kill]'))return false;
  cardMotion?.stop();
  return {card,start:Number(card.dataset.lift)||0};
 },
 move({delta,context}){
  const lift=Math.min(14,context.start+delta);
  context.card.dataset.lift=lift;
  context.card.style.transform=`translate3d(0,${lift}px,0)`;
 },
 end({context,velocity,intent},canceled){
  const card=context.card;
  if(!intent&&!canceled){openApp(card.dataset.card,card);return}
  const lift=Number(card.dataset.lift)||0;
  const close=!canceled&&lift+velocity*110<-75;
  const stop=spring(lift,close?-scr.clientHeight:0,velocity,value=>{
   card.dataset.lift=value;card.style.transform=`translate3d(0,${value}px,0)`;
  },()=>{cardMotion=null;if(close)kill(card.dataset.card);else{delete card.dataset.lift;card.style.removeProperty('transform')}},immediate());
  cardMotion={stop};
 },
});
cards.addEventListener('keydown',e=>{const c=e.target.closest('[data-card]');if(!c)return;if(e.key==='Enter')openApp(c.dataset.card,c);if(e.key==='Delete'||e.key==='Backspace')kill(c.dataset.card)});
$('#sw').addEventListener('click',e=>{if(scr.classList.contains('sw-on')&&(e.target.id==='sw'||e.target.id==='cards'))goHome()});
$('#scrim').onclick=()=>{closeAll();sync();restoreFocus()};$('#pill').onclick=srch;
/* delegación */
scr.addEventListener('click',e=>{
 const action=e.target.closest('[data-layout]')?.dataset.layout;
 if(action){layout.action(action);if(action==='edit')goHome();else render('ajustes');return}
 const city=e.target.closest('[data-city-remove]');
 if(city){updateCities(city.dataset.cityRemove,false);refreshWorldClock();return}
 const time=e.target.closest('[data-time]');
 if(time){clock.action(time.dataset.time,$('#a-reloj .sc'));return}
 if(e.target.closest('[data-lock]')){
  goHome();try{sessionStorage.removeItem('bcm.unlocked')}catch{}
  scr.classList.add('lk');sync();lock.focus({preventScroll:true});return;
 }
 const t=e.target.closest('[data-open],[data-back],[data-view],[data-tab],[data-wp],[data-t],[data-live],[data-copy],[data-share],[data-kill],[data-ver]');if(!t)return;const d=t.dataset;
 if(d.open==='instagram'&&instagramProfile){window.open(instagramProfile,'_blank','noopener,noreferrer');return}
 if(d.open!==undefined)openApp(d.open,t);else if(d.back!==undefined)render(cur,'');else if(d.view!==undefined)render(cur,d.view);
 else if(d.tab){const a=t.closest('.app');$$('[data-tab]',a).forEach(b=>b.classList.toggle('on',b===t));$$('[data-pane]',a).forEach(p=>p.hidden=p.dataset.pane!==d.tab)}
 else if(d.wp!==undefined){scr.dataset.wp=d.wp;sync();persist()}
 else if(d.t){if(d.t==='wp')scr.dataset.wp=(+scr.dataset.wp+1)%WALLPAPERS.length;else if(d.t==='link')copy(cur||'');else if(d.t==='cine'){ST.cine=!ST.cine;scr.classList.toggle('cinematic',ST.cine)}else ST[d.t]=!ST[d.t];sync();persist()}
 else if(d.live)live(t.closest('.app').querySelector('#pv,#bw'),d.live);
 else if(d.copy!==undefined)copy(d.copy);else if(d.share!==undefined){navigator.share?navigator.share({title:'BCM OS',url:link('')}).catch(()=>{}):copy('')}
 else if(d.kill)kill(d.kill);
 else if(d.ver!==undefined){ver=(ver||0)+1;if(ver>=5)egg('cine','Descubrimiento: modo cine')}});
let ver=0;
scr.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-br]')){ST.br=+t.value;sync();persist()}if(t.id==='q'){const q=norm(t.value.trim());fill(q);if(q==='bcm'){egg('bcm','Descubrimiento: hola, BCM');scr.dataset.wp=(+scr.dataset.wp+1)%WALLPAPERS.length;sync();persist()}}});
scr.addEventListener('change',e=>{if(e.target.matches('[data-folder-choice]')&&e.target.value){layout.add(e.target.value);render('ajustes')}});
function refreshWorldClock(){
 const root=$('#a-reloj .sc'), old=$('.world-clock',root);
 old.outerHTML=worldClock();
 repaintClock(root,new Date());
 $('.world-clock select',root)?.focus({preventScroll:true});
}
scr.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.matches('[data-city-form]')){updateCities(new FormData(e.target).get('zone'),true);refreshWorldClock();return}
if(!e.target.matches('[data-url]'))return;let v=$('#u').value.trim();if(!v)return;if(!/^https?:\/\//i.test(v))v='https://'+v;try{v=new URL(v).href}catch(x){return say('Dirección no válida')}live($('#bw'),v)});
addEventListener('keydown',e=>{const c=n=>scr.classList.contains(n),inp=/INPUT|TEXTAREA/.test(e.target.tagName);
 if(c('lk')){if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();stopLock();settleLock(true,scr.clientHeight)}return}
 if(e.key==='Enter'&&e.target.id==='q'){const b=$('#res [data-open]');if(b)b.click();return}
 if(e.key==='Escape'){if(c('sr-on')||c('sw-on')||c('p-np')||c('p-cc')){closeAll();sync();restoreFocus()}else if(cur&&view[cur])render(cur,'');else goHome();return}
 if(inp||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='h')goHome();else if(k==='r')switchOpen();else if(k==='/'){e.preventDefault();srch()}else if(k==='n')pan('np');else if(k==='c')pan('cc')});
let raf=0;addEventListener('pointermove',e=>{if(raf||ST.lite||e.pointerType!=='mouse'||!matchMedia('(min-width:601px)').matches)return;raf=requestAnimationFrame(()=>{raf=0;const r=scr.getBoundingClientRect();scr.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');scr.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')})});
/* arranque */
$('#project-count').textContent=projects.length;
const layout=createLayout({
 grid:$('#grid'),dock,home,defaults:{grid:G},contactShortcuts,
 icon:(id,inDock=false)=>`<button class="ic" data-open="${id}"${inDock?` aria-label="${plain(id)}"`:''}>${tile(id)}${inDock?'':`<span>${N[id]}</span>`}</button>`,
});
APPS.forEach(i=>{const a=document.createElement('div');a.className='app';a.id='a-'+i;a.setAttribute('role','dialog');a.setAttribute('aria-label',plain(i));a.innerHTML='<div class="sc" tabindex="-1"></div>';$('#apps').appendChild(a)});
function tick(){const d=new Date(),t=d.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false}),f=d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
 $('#clk').textContent=t;$('#lt').textContent=t;$('#wt').textContent=t;$('#ld').textContent=f;$('#wd').textContent=f}
tick();setInterval(tick,15000);
if(matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.hardwareConcurrency||8)<=2)ST.lite=true;

try{
 const saved=JSON.parse(localStorage.getItem('bcm.os.preferences'));
 if(saved){
  if(Number.isInteger(saved.wp)&&saved.wp>=0&&saved.wp<WALLPAPERS.length)scr.dataset.wp=saved.wp;
  if(Number.isFinite(saved.br))ST.br=Math.max(30,Math.min(100,saved.br));
  if(typeof saved.lite==='boolean')ST.lite=saved.lite;
  if(Array.isArray(saved.eggs))for(const id of saved.eggs)if(['lock','cine','bcm'].includes(id))eggs.add(id);
  if(eggs.has('lock'))$('#lt').classList.add('sh');
 }
}catch{}
try{if(sessionStorage.getItem('bcm.unlocked'))scr.classList.remove('lk')}catch{}
addEventListener('hashchange',fromHash);addEventListener('popstate',fromHash);sync();fromHash();
if(boot){
 const progress=$('.boot-progress',boot);
 const finish=()=>document.documentElement.classList.remove('booting');
 if(immediate()) finish();
 else{
  const pacing=progress.getAnimations?.().find(animation=>animation.animationName==='boot-fill');
  const minimum=pacing ? pacing.finished.catch(()=>{}) : new Promise(resolve=>setTimeout(resolve,3000));
  const loaded=document.readyState==='complete' ? Promise.resolve() :
   new Promise(resolve=>addEventListener('load',resolve,{once:true}));
  Promise.all([minimum,loaded]).then(()=>{
   if(immediate()){finish();return}
   progress.value=1;
   $('.boot-status',boot).textContent='Sistema listo';
   boot.classList.add('boot-ready');
  });
  boot.addEventListener('animationend',event=>{
   if(event.animationName==='boot-dismiss') finish();
  });
 }
}
})();

if ("serviceWorker" in navigator) addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
