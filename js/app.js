import { ideaView, submitIdea } from './ideas.js';
import { appIcon, systemIcon, weatherIcon } from './icons.js';
import { servicesView, submitServiceQuote } from './services.js';
import { aboutView } from './about.js';
import { createNews, newsView } from './news.js';
import { createWeather, weatherView } from './weather.js';
import { createArcade } from './arcade.js';
import { updateCities, worldClock, paintClock as repaintClock } from './world-clock.js';
import { createAdaptive } from './adaptive.js';
import { createLayout } from './layout.js';
import { additions, projects, portfolioSummary, createClock, instagramProfile } from './apps.js';
import { clamp, elastic, spring, track } from './gestures.js';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// SVG backdrop filters render reliably in Chromium. Other engines keep CSS glass.
if(navigator.userAgentData?.brands.some(({brand})=>brand==='Chromium') &&
 CSS.supports('backdrop-filter','url("#bcm-dock-lens")')){
 document.documentElement.classList.add('glass-refraction');
}
const boot=document.documentElement.classList.contains('booting') ? $('.boot') : null;
if(boot) $('.boot-status',boot).textContent='Preparando el sistema…';
const scr=$('#scr'),home=$('#home'),dock=$('#dock'),lock=$('#lock'),MR=projects.find(project=>project.app==='mr').url;
const WALLPAPERS=['Midnight Horizon','Titanium Architecture','Dark Prism','Eclipse','Pearl','Aurora'];
const SHOTS=["./images/myr-consultores.webp"];
const N={mr:'M&amp;R','sobre-mi':'Sobre mí',servicios:'Servicios',ajustes:'Ajustes'};
const K={mr:'consultores proyecto myr',servicios:'areas landing tienda',ajustes:'configuracion fondo brillo',['sobre-mi']:'about benjamin'};
const hiddenApps=new Set(['creator-studio','agent-studio']);
const G=['mr','sobre-mi','servicios','ajustes',...Object.keys(additions).filter(id=>id!=='instagram'&&!hiddenApps.has(id)),'noticias','idea'],searchableApps=[...G,'instagram'],APPS=[...searchableApps,'clima'];
for(const [id,[name]] of Object.entries(additions)){N[id]=name;K[id]=name}
K.store='trabajos web portafolio';
N.clima='Clima';K.clima='tiempo meteorologia pronostico';
N.noticias='Noticias';K.noticias='actualidad prensa';
N.idea='Mándame tu idea';K.idea='propuesta proyecto aplicación SaaS';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),plain=id=>N[id].replace('&amp;','&');
const instagramIcon='<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r=".7"/>';
const tile=id=>id==='clima'?`<i class="glass tl" data-app="clima">${weatherIcon('partly')}</i>`:appIcon(id)||(id==='mr'?'<i class="glass tl" data-app="mr"><img src="./images/myr-favicon.svg" alt="" width="128" height="128"></i>':`<i class="glass tl${id==='instagram'?' instagram-mark':''}" data-app="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${instagramIcon}</svg></i>`);
const linkedin='https://www.linkedin.com/in/benjam%C3%ADn-corrales';
const whatsapp='https://wa.me/56984643518';
const contactLinks=[
 ['LinkedIn',linkedin,'linkedin-mark',
  '<path fill="#fff" d="M4 9h3.6v11H4Zm1.8-5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.5v1.5A4 4 0 0 1 17 8.7c3 0 4 1.7 4 4.6V20h-3.6v-6c0-1.5-.5-2.2-1.7-2.2-1.3 0-2.1.9-2.1 2.4V20H10Z"/>'],
 ['Gmail','mailto:benjamincorrales20@gmail.com','gmail-mark',
  '<path fill="#4285f4" d="M2 7.8 5.8 10.6V19H3.2A1.2 1.2 0 0 1 2 17.8Z"/><path fill="#34a853" d="m18.2 10.6 3.8-2.8v10a1.2 1.2 0 0 1-1.2 1.2h-2.6Z"/><path fill="#ea4335" d="M5.8 5.5 12 10.1l6.2-4.6v5.1L12 15.2l-6.2-4.6Z"/><path fill="#fbbc04" d="m18.2 5.5 1.5-1.1A1.45 1.45 0 0 1 22 5.6v2.2l-3.8 2.8Z"/><path fill="#c5221f" d="M2 5.6a1.45 1.45 0 0 1 2.3-1.2l1.5 1.1v5.1L2 7.8Z"/>'],
 ['WhatsApp',whatsapp,'whatsapp-mark',
  '<path d="M20.5 11.7a8.5 8.5 0 0 1-12.7 7.4L3.5 20.3l1.2-4.2A8.5 8.5 0 1 1 20.5 11.7Z" fill="none" stroke="#fff" stroke-width="1.65" stroke-linejoin="round"/><path fill="#fff" d="M8.3 7.1c.3-.2.8-.3 1 .1l1 2c.1.3 0 .5-.3.8l-.5.6c.7 1.5 1.9 2.7 3.5 3.3l.6-.8c.2-.3.5-.4.8-.2l2 1c.3.2.2.7 0 1.1-.5 1-1.6 1.4-2.6 1.2-3-.6-6.1-3.5-6.6-6.3-.2-1.1.2-2.2 1.1-2.8Z"/>']
];
const contactLink=([name,href,mark,logo],inSearch=false)=>
 `<a class="${inSearch?'row':'ic'}" href="${href}" aria-label="${name}"${name!=='Gmail'?' target="_blank" rel="noopener noreferrer"':''}><i class="glass tl ${mark}"><svg viewBox="0 0 24 24" aria-hidden="true">${logo}</svg></i>${inSearch?`<b>${name}</b>`:''}</a>`;
const contactShortcuts=`<button class="ic" data-open="instagram" aria-label="Instagram">${tile('instagram')}</button>`+contactLinks.map(link=>contactLink(link)).join('');
const ST={lite:false,torch:false,br:100},eggs=new Set();let cur=null,rec=[],view={},last=0;
const V={
mr:()=>`<div class="url">myrconsultores.cl</div><h2>M&amp;R Consultores</h2><div class="tabs"><button class="on" data-tab="v">Vista</button><button data-tab="i">Información</button></div>
<div data-pane="v"><div class="pv" id="pv" tabindex="0" role="region" aria-label="Captura desplazable del proyecto">${SHOTS.length?SHOTS.map(s=>`<img alt="Captura completa de M&amp;R Consultores" width="1895" height="6637" decoding="async" src="${s}">`).join(''):'<div class="shot">Aquí irá una captura real desplazable de myrconsultores.cl. Todavía no hay una cargada.</div>'}</div><a class="btn pri" href="${MR}" target="_blank" rel="noopener">Sitio original ↗</a></div>
<div data-pane="i" hidden><p>Sitio web corporativo desarrollado para una empresa de asesoría contable, tributaria y laboral, con un diseño profesional, navegación intuitiva y acceso a sus servicios.</p><button class="btn" data-copy="mr">Copiar enlace a este proyecto</button></div>`,
'sobre-mi':()=>aboutView({whatsapp,linkedin}),
servicios:view=>servicesView(view,projects),
ajustes:()=>`<div class="settings-layout"><nav class="settings-sidebar" aria-label="Categorías de Ajustes">
 <button type="button" data-settings-jump="settings-wallpaper">Fondo de pantalla</button>
 <button type="button" data-settings-jump="settings-display">Pantalla</button>
 <button type="button" data-settings-jump="settings-info">Sistema</button>
 <button type="button" data-settings-jump="settings-layout">Distribución</button></nav>
 <div class="settings-content"><h2>Ajustes</h2><p class="mu" tabindex="-1" id="settings-wallpaper">Fondo de pantalla</p><div class="sws">${WALLPAPERS.map((name,i)=>`<button data-wp="${i}" aria-label="${name}" title="${name}"></button>`).join('')}</div>
<button class="row" id="settings-display" data-t="lite" aria-pressed="false"><span><b>Modo ligero</b><small>Menos efectos y animaciones</small></span><em class="onoff"></em></button>
<label class="row"><b>Brillo</b><input type="range" min="30" max="100" data-br aria-label="Brillo"></label>
<button class="row" id="settings-info" data-ver><span><b>Acerca de BCM OS</b><small>Versión 1.1</small></span></button>
<div class="row"><span><b>Descubrimientos</b><small id="eg">${eggs.size} de 3</small></span></div>
<div class="row"><span><b>Atajos</b><small>H inicio · R recientes · / buscar · N notificaciones · C control · Esc atrás</small></span></div><div id="settings-layout" tabindex="-1">${layout.controls()}</div></div></div>`};
for(const [id,[,renderApp]] of Object.entries(additions))V[id]=renderApp;
V.noticias=newsView;V.clima=weatherView;V.idea=ideaView;
for(const slot of $$('[data-system-icon]'))slot.innerHTML=systemIcon(slot.dataset.systemIcon);
const clock=createClock(),arcade=createArcade(),news=createNews(),weather=createWeather($('#weather-widget'),(kind,temperature)=>{
 const icon=weatherIcon(kind);
 $('#status-weather').innerHTML=icon;
 const desktopWeather=$('#desktop-weather');
 desktopWeather.innerHTML=icon;
 desktopWeather.append(temperature);
});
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
const link=id=>location.href.split('#')[0]+(id?'#'+(id==='store'?'proyectos':id):'');
function copy(id){const u=link(id);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>say('Enlace copiado'),()=>say(u))}
let readingHistory=false;
function sh(id){if(readingHistory||location.href===link(id))return;history.pushState(id==='clima'?{fromWeatherWidget:true}:null,'',link(id))}
function fromHash(){readingHistory=true;try{let id=location.hash.slice(1);if(id==='clima'&&!history.state?.fromWeatherWidget){id='';history.replaceState(null,'',link(id))}if(id==='proyectos')id='store';else if(id==='store'||id==='bsmt'){id='store';history.replaceState(null,'',link(id))}if(APPS.includes(id)){if(id!==cur)openApp(id)}else if(cur)goHome()}finally{readingHistory=false}}
function persist(){try{localStorage.setItem('bcm.os.preferences',JSON.stringify({wp:+scr.dataset.wp,br:ST.br,lite:ST.lite,eggs:[...eggs]}))}catch{}}
function sync(){const c=n=>scr.classList.contains(n),lk=c('lk'),ov=c('sr-on')||c('sw-on')||c('p-np')||c('p-cc');
 lock.inert=!lk;island.inert=lk;home.inert=dock.inert=lk||(!adaptive.desktop&&!!cur)||ov;$('#desktop-menu').inert=lk;$('#tablet-search').inert=lk||!!cur||ov;$('#srch').inert=!c('sr-on');$('#sw').inert=!c('sw-on');$('#np').inert=!c('p-np');$('#cc').inert=!c('p-cc');
 const visibleApp=id=>adaptive.desktop?adaptive.state(id)==='open':cur===id;
 APPS.forEach(id=>{
  const app=$('#a-'+id),visible=visibleApp(id);
  if(adaptive.desktop)app.classList.toggle('open',visible);
  app.inert=!visible||ov||lk;
 });
 $('#active-app').textContent=cur?plain(cur):'';
 for(const button of $$('.desktop-dock-apps [data-open]',dock)){
  const state=adaptive.state(button.dataset.open);
  button.dataset.running=String(state!=='closed');
  if(button.dataset.open===cur)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
 }$$('.sb button').forEach(b=>b.inert=lk);$('#hb').inert=lk;document.body.classList.toggle('lite',ST.lite);scr.classList.toggle('torch',ST.torch);$('#dim').style.opacity=(100-ST.br)/100;
 $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',!!ST[b.dataset.t]));$$('[data-wp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wp===scr.dataset.wp));$$('[data-br]').forEach(i=>i.value=ST.br);
 const visible=visibleApp('reloj')&&!ov&&!lk&&!document.hidden;
 if(visible!==clockVisible){clockVisible=visible;clock.watch(visible?$('#a-reloj .sc'):null)}
 const foreground=!ov&&!lk&&!document.hidden;
 arcade.watch(cur==='juegos'&&foreground?$('#a-juegos .sc'):null);
 news.watch(visibleApp('noticias')&&foreground?$('#a-noticias .sc'):null);
 weather.watch(visibleApp('clima')&&foreground?$('#a-clima .sc'):null,!lk&&!document.hidden);
}
function restoreFocus(){(cur?$('#a-'+cur+' .sc'):home).focus({preventScroll:true})}
function closeAll(){cancelPanelMotion();['sr-on','sw-on','p-np','p-cc'].forEach(n=>scr.classList.remove(n))}
function unlock(){try{sessionStorage.setItem('bcm.unlocked','1')}catch{}scr.classList.remove('lk');sync();home.focus({preventScroll:true})}
function render(id,v){const a=$('#a-'+id),s=$('.sc',a);view[id]=v||'';s.innerHTML=(v&&id!=='juegos'&&id!=='servicios'?'<button class="bk" data-back>‹ Atrás</button>':'')+V[id](v||'');s.scrollTop=0;sync();if(id==='servicios'&&cur===id)s.querySelector('h2').focus({preventScroll:true})}
function closeApp(){if(!cur)return;if(adaptive.desktop){windowAction(cur,'close');return}const a=$('#a-'+cur);
 const icon=$('#grid [data-open="'+cur+'"],#dock [data-open="'+cur+'"]');
 if(icon){
  const from=icon.getBoundingClientRect(),screen=scr.getBoundingClientRect();
  a.style.transformOrigin=`${from.left+from.width/2-screen.left}px ${from.top+from.height/2-screen.top}px`;
 }a.classList.remove('open');cur=null;scr.classList.remove('inapp');sh('');sync()}
function openApp(id,el){if(!APPS.includes(id))return;closeAll();unlock();const a=$('#a-'+id);
 if(!a.dataset.r){render(id);a.dataset.r=1}
 if(adaptive.desktop){adaptive.open(id);activateWindow(id);return}
 if(cur&&cur!==id)$('#a-'+cur).classList.remove('open');
 if(id!=='clima')rec=[id,...rec.filter(x=>x!==id)];const s=scr.getBoundingClientRect(),r=(el&&el.isConnected?el:home).getBoundingClientRect();
 a.style.transformOrigin=el?`${r.left+r.width/2-s.left}px ${r.top+r.height/2-s.top}px`:'50% 85%';
 a.getBoundingClientRect();a.classList.add('open');scr.classList.add('inapp');cur=id;sh(id);sync();$('.sc',a).focus({preventScroll:true})}
function activateWindow(id,focus=true){
 if(cur!==id||focus){
  adaptive.focus(id);cur=id;sh(id);sync();
 }
 if(focus)$('#a-'+id+' .sc').focus({preventScroll:true});
}
function windowAction(id,command){
 if(!adaptive.desktop)return;
 if(command==='maximize'){activateWindow(id,false);adaptive.maximize(id);return}
 if(command==='minimize')adaptive.park(id);
 else adaptive.dismiss(id);
 if(cur===id){
  cur=adaptive.foremost();sh(cur||'');sync();restoreFocus();
 }else sync();
}
function goHome(){
 closeAll();
 if(adaptive.desktop){
  for(const id of APPS)if(adaptive.state(id)==='open')adaptive.park(id);
  cur=null;sh('');sync();restoreFocus();return;
 }
 closeApp();sync();restoreFocus();
}
function kill(id){rec=rec.filter(x=>x!==id);const a=$('#a-'+id);delete a.dataset.r;if(cur===id)closeApp();switchOpen()}
function switchOpen(){
 if(adaptive.desktop){srch();return}
 closeAll();if(cur)closeApp();
 const cards=$('#cards');cards.replaceChildren();
 for(const id of rec){
  const card=document.createElement('div');card.className='cd';card.tabIndex=0;card.dataset.card=id;card.setAttribute('role','group');card.setAttribute('aria-label',plain(id));
  const launch=document.createElement('button');launch.className='recent-open';launch.dataset.open=id;
  launch.innerHTML=tile(id)+'<strong>'+N[id]+'</strong>';
  const source=$('#a-'+id+' .sc'),excerpt=document.createElement('span');
  excerpt.textContent=source.querySelector('h2')?.textContent||plain(id);
  const copy=document.createElement('small');
  copy.textContent=(source.querySelector('p,.url')?.textContent||'').trim().slice(0,130);
  if(id==='mr'||id==='store'){const image=document.createElement('img');image.src='./images/myr-portada.webp';image.alt='';launch.append(image)}
  launch.append(excerpt,copy);
  const close=document.createElement('button');close.className='x';close.dataset.kill=id;close.textContent='✕';close.setAttribute('aria-label','Cerrar '+plain(id));
  card.append(launch,close);cards.append(card);
 }
 if(!rec.length)cards.innerHTML='<p class="mu c">Sin aplicaciones recientes</p>';
 cards.scrollLeft=0;scr.classList.add('sw-on');sync();$('#sw').focus({preventScroll:true});
}
function pan(id){animatePanel(id)}
function fill(q){
 const catalog=adaptive.desktop?APPS:searchableApps;
 const apps=catalog.filter(id=>norm(plain(id)+' '+K[id]).includes(q))
  .map(id=>`<button class="row" data-open="${id}">${tile(id)}<b>${N[id]}</b></button>`);
 const contacts=adaptive.desktop?contactLinks.filter(([name])=>norm(name).includes(q)).map(link=>contactLink(link,true)):[];
 $('#res').innerHTML=apps.concat(contacts).join('')||'<p class="mu">Sin resultados</p>';
}
function srch(){closeAll();scr.classList.add('sr-on');$('#q').value='';fill('');sync();setTimeout(()=>$('#q').focus(),60)}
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
$('#scrim').onclick=()=>{closeAll();sync();restoreFocus()};
$('#srch').addEventListener('click',e=>{if(adaptive.desktop&&e.target===$('#srch')){closeAll();sync();restoreFocus()}});
/* delegación */
scr.addEventListener('click',e=>{
 const system=e.target.closest('[data-system]')?.dataset.system;
 if(system){
  if(system==='home')goHome();
  if(system==='search')srch();
  if(system==='notifications')pan('np');
  if(system==='control')pan('cc');
  return;
 }
 const section=e.target.closest('[data-settings-jump]')?.dataset.settingsJump;
 if(section){const target=document.getElementById(section);target.scrollIntoView({block:'start'});target.focus({preventScroll:true});return}
 const action=e.target.closest('[data-layout]')?.dataset.layout;
 if(action){layout.action(action);if(action==='edit')goHome();else render('ajustes');return}
 const city=e.target.closest('[data-city-remove]');
 if(city){updateCities(city.dataset.cityRemove,false);refreshWorldClock();return}
 const t=e.target.closest('[data-open],[data-back],[data-view],[data-tab],[data-wp],[data-t],[data-copy],[data-share],[data-kill],[data-ver]');if(!t)return;const d=t.dataset;
 if(d.open==='instagram'&&instagramProfile){window.open(instagramProfile,'_blank','noopener,noreferrer');return}
 const appId=t.closest('.app')?.id.slice(2)||cur;
 if(d.open!==undefined)openApp(d.open,t);else if(d.back!==undefined)render(appId,'');else if(d.view!==undefined)render(appId,d.view);
 else if(d.tab){const a=t.closest('.app');$$('[data-tab]',a).forEach(b=>b.classList.toggle('on',b===t));$$('[data-pane]',a).forEach(p=>p.hidden=p.dataset.pane!==d.tab)}
 else if(d.wp!==undefined){scr.dataset.wp=d.wp;sync();persist()}
 else if(d.t){if(d.t==='wp')scr.dataset.wp=(+scr.dataset.wp+1)%WALLPAPERS.length;else if(d.t==='link')copy(cur||'');else if(d.t==='cine'){ST.cine=!ST.cine;scr.classList.toggle('cinematic',ST.cine)}else ST[d.t]=!ST[d.t];sync();persist()}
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
scr.addEventListener('submit',e=>{
 if(e.target.matches('[data-idea-form]')){
  e.preventDefault();submitIdea(e.target);return;
 }
 if(e.target.matches('[data-service-quote]')){
  e.preventDefault();submitServiceQuote(e.target,whatsapp);return;
 }
 if(!e.target.matches('[data-city-form]'))return;
 e.preventDefault();updateCities(new FormData(e.target).get('zone'),true);refreshWorldClock();
});
addEventListener('keydown',e=>{const c=n=>scr.classList.contains(n),inp=/INPUT|TEXTAREA/.test(e.target.tagName);
 if(c('lk')){if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();stopLock();settleLock(true,scr.clientHeight)}return}
 if(e.key==='Enter'&&e.target.id==='q'){const b=$('#res button[data-open],#res a[href]');if(b)b.click();return}
 if(e.key==='Escape'){if(c('sr-on')||c('sw-on')||c('p-np')||c('p-cc')){closeAll();sync();restoreFocus()}else if(cur&&view[cur])render(cur,'');else goHome();return}
 if(adaptive.desktop&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();srch();return}
 if(inp||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='h')goHome();else if(k==='r')switchOpen();else if(k==='/'){e.preventDefault();srch()}else if(k==='n')pan('np');else if(k==='c')pan('cc')});
let raf=0;addEventListener('pointermove',e=>{if(raf||ST.lite||document.documentElement.dataset.os==='desktop'||e.pointerType!=='mouse'||!matchMedia('(min-width:601px)').matches)return;raf=requestAnimationFrame(()=>{raf=0;const r=scr.getBoundingClientRect();scr.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');scr.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')})});
/* arranque */
$('#project-count').textContent=projects.length;
$('#project-summary').textContent=portfolioSummary();
const adaptive=createAdaptive(scr,{activate:activateWindow,action:windowAction,change(next){
 if(next==='desktop'){
  if(cur)adaptive.open(cur);
  scr.classList.remove('inapp');
 }else{
  for(const id of APPS)$('#a-'+id).classList.toggle('open',cur===id);
  scr.classList.toggle('inapp',!!cur);
 }
 if(scr.classList.contains('sr-on'))fill(norm($('#q').value.trim()));
 sync();
}});
const desktopShortcuts='<span class="desktop-dock-apps">'+G.map(id=>
 `<button class="ic" data-open="${id}" aria-label="${plain(id)}" data-label="${plain(id)}">${tile(id)}</button>`
).join('')+'</span>';
const layout=createLayout({
 grid:$('#grid'),dock,home,defaults:{grid:G},contactShortcuts:desktopShortcuts+contactShortcuts,
 icon:(id,inDock=false)=>`<button class="ic" data-open="${id}"${inDock?` aria-label="${plain(id)}"`:''}>${tile(id)}${inDock?'':`<span>${N[id]}</span>`}</button>`,
});
APPS.forEach(i=>{const a=document.createElement('div');a.className='app glass-enhanced';a.id='a-'+i;a.setAttribute('role','dialog');a.setAttribute('aria-label',plain(i));a.innerHTML='<div class="sc" tabindex="-1"></div>';$('#apps').appendChild(a);adaptive.register(i,a,plain(i))});
adaptive.init();
function tick(){const d=new Date(),t=d.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false}),f=d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
 $('#clk').textContent=t;$('#lt').textContent=t;$('#wt').textContent=t;$('#ld').textContent=f;$('#wd').textContent=f;
 $('#desktop-time').textContent=t;
 $('#desktop-date').textContent=d.toLocaleDateString('es-CL',{weekday:'short',day:'numeric',month:'short'});
}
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
if(boot)weather.preload();
addEventListener('hashchange',fromHash);addEventListener('popstate',fromHash);sync();fromHash();
import('./glass/surfaces.js').then(({installGlass})=>installGlass(scr)).catch(()=>{});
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

if ("serviceWorker" in navigator) {
 const worker = document.documentElement.hasAttribute('data-bcm-turnstile') ? './sw.js?turnstile' : './sw.js';
 const register = () => navigator.serviceWorker.register(worker).catch(()=>{});
 if (document.readyState === 'complete') register();
 else addEventListener('load', register, {once:true});
}
