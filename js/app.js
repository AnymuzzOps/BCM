(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const scr=$('#scr'),home=$('#home'),dock=$('#dock'),lock=$('#lock'),MR='https://myrconsultores.cl/';
const SHOTS=["./images/myr-consultores.webp"];
const P={proyectos:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
'sobre-mi':'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',servicios:'<path d="M4 7h16M4 12h16M4 17h10"/>',
contacto:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="m4 8 8 6 8-6"/>',navegador:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
archivos:'<path d="M3.5 8a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
ajustes:'<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>',
lab:'<path d="M10 3.5h4M11 3.5V9l-5 8.5a2 2 0 0 0 1.7 3h8.6a2 2 0 0 0 1.7-3L13 9V3.5"/><path d="M8.5 15h7"/>'};
const N={proyectos:'Proyectos',mr:'M&amp;R','sobre-mi':'Sobre mí',servicios:'Servicios',contacto:'Contacto',navegador:'Navegador',archivos:'Archivos',ajustes:'Ajustes',lab:'BCM Lab'};
const K={mr:'consultores proyecto myr',proyectos:'trabajos web',servicios:'areas landing tienda',contacto:'correo mensaje',navegador:'web internet',archivos:'documentos',ajustes:'configuracion fondo brillo',lab:'juegos minijuegos experimentos',['sobre-mi']:'about benjamin'};
const G=['mr','sobre-mi','servicios','archivos','ajustes'],D=['proyectos','navegador','contacto','lab'],APPS=[...G,...D];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),plain=id=>N[id].replace('&amp;','&');
const tile=id=>id==='mr'?'<i class="glass tl">M&amp;R</i>':`<i class="glass tl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id]}</svg></i>`;
const S=[['Páginas corporativas','Sitios diseñados para presentar empresas, servicios y canales de contacto de forma clara y profesional.'],['Landing pages','Páginas enfocadas en comunicar una propuesta específica y dirigir la atención hacia una acción concreta.'],['Tiendas online','Espacios pensados para mostrar productos y facilitar procesos de compra digitales.'],['Portafolios profesionales','Sitios creados para mostrar proyectos, identidad y experiencia de una persona o marca.']];
const ABOUT='Soy Benjamín Corrales Mira, apasionado por el desarrollo web y la creación de soluciones digitales. Mi objetivo es ayudar a negocios y profesionales a construir una presencia online moderna, atractiva y funcional.';
const F={perfil:['Perfil.txt','Benjamín Corrales Mira\nDesarrollo web\n\n'+ABOUT],areas:['Áreas de trabajo.txt',S.map(s=>s.join('\n')).join('\n\n')]};
const ST={lite:false,torch:false,br:100},eggs=new Set();let cur=null,rec=[],view={},last=0;
const row=(k,t,s)=>`<button class="row" data-view="${k}"><span><b>${t}</b><small>${s}</small></span><em>›</em></button>`;
const V={
proyectos:()=>`<h2>Proyectos</h2><p class="mu">Trabajos web reales. El portafolio sigue creciendo.</p><button class="row" data-open="mr">${tile('mr')}<span><b>M&amp;R Consultores</b><small>Proyecto web · myrconsultores.cl</small></span><em>›</em></button><div class="row off">Pronto se sumarán nuevos proyectos.</div>`,
mr:()=>`<div class="url">myrconsultores.cl</div><h2>M&amp;R Consultores</h2><div class="tabs"><button class="on" data-tab="v">Vista</button><button data-tab="i">Información</button></div>
<div data-pane="v"><div class="pv" id="pv" tabindex="0" role="region" aria-label="Captura desplazable del proyecto">${SHOTS.length?SHOTS.map(s=>`<img alt="Captura completa de M&amp;R Consultores" width="1895" height="6637" decoding="async" src="${s}">`).join(''):'<div class="shot">Aquí irá una captura real desplazable de myrconsultores.cl. Todavía no hay una cargada.</div>'}</div><a class="btn pri" href="${MR}" target="_blank" rel="noopener">Sitio original ↗</a></div>
<div data-pane="i" hidden><p>Sitio web corporativo desarrollado para una empresa de asesoría contable, tributaria y laboral, con un diseño profesional, navegación intuitiva y acceso a sus servicios.</p><button class="btn" data-copy="mr">Copiar enlace a este proyecto</button></div>`,
'sobre-mi':()=>`<div class="av glass">B</div><h2>Benjamín Corrales Mira</h2><p class="mu">Desarrollo web</p><p>${ABOUT}</p>`,
servicios:()=>`<h2>Servicios</h2><p class="mu">Tipos de sitios web que he desarrollado o que forman parte de mi enfoque de trabajo.</p>${S.map(([t,d])=>`<details class="row"><summary><b>${t}</b></summary><p class="mu">${d}</p></details>`).join('')}`,
contacto:()=>`<h2>Contacto</h2><p>Canales de contacto disponibles próximamente.</p><button class="btn pri" data-copy="">Copiar enlace de BCM OS</button><button class="btn" data-share>Compartir</button>`,
navegador:()=>`<form class="bar" data-url><input id="u" inputmode="url" placeholder="Ingresa una dirección" aria-label="Dirección"><button class="btn pri" style="margin:0">Ir</button></form><div id="bw"><h3>Favoritos</h3><button class="row" data-live="${MR}"><span><b>M&amp;R Consultores</b><small>myrconsultores.cl</small></span></button><button class="row" data-open="proyectos"><span><b>Portafolio actual</b><small>Abrir Proyectos en BCM OS</small></span></button></div>`,
archivos:v=>v==='p'?`<h2>Proyectos</h2><button class="row" data-open="mr">${tile('mr')}<span><b>M&amp;R Consultores.url</b><small>Abrir en BCM OS</small></span></button>`:F[v]?`<h2>${F[v][0]}</h2><pre>${F[v][1]}</pre>`:`<h2>Archivos</h2>${row('p','Proyectos','Carpeta')}${row('perfil','Perfil.txt','Documento')}${row('areas','Áreas de trabajo.txt','Documento')}`,
ajustes:()=>`<h2>Ajustes</h2><p class="mu">Fondo de pantalla</p><div class="sws">${[0,1,2,3].map(i=>`<button data-wp="${i}" aria-label="Fondo ${i+1}"></button>`).join('')}</div>
<button class="row" data-t="lite" aria-pressed="false"><span><b>Modo ligero</b><small>Menos efectos y animaciones</small></span><em class="onoff"></em></button>
<label class="row"><b>Brillo</b><input type="range" min="30" max="100" data-br aria-label="Brillo"></label>
<button class="row" data-ver><span><b>Acerca de BCM OS</b><small>Versión 1.0</small></span></button>
<div class="row"><span><b>Descubrimientos</b><small id="eg">${eggs.size} de 4</small></span></div>
<div class="row"><span><b>Atajos</b><small>H inicio · R recientes · / buscar · N notificaciones · C control · Esc atrás</small></span></div>`,
lab:v=>v==='cristal'?`<h2>Cristal</h2><p class="mu">Arrastra y lanza la esfera.</p><div class="arena"><i class="orb"></i></div><p class="mu" id="hits">Rebotes: 0</p>`:v==='reflejos'?`<h2>Reflejos</h2><p class="mu">Toca el círculo cuando se ilumine.</p><div class="arena"><button class="tgt" aria-label="Objetivo"></button></div><p class="mu" id="out">Espera la luz…</p>`:`<h2>BCM Lab</h2><p class="mu">Experimentos propios. No son trabajos para clientes.</p>${row('cristal','Cristal','Física con vidrio líquido')}${row('reflejos','Reflejos','Minijuego de reacción')}`};
/* utilidades */
function say(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>t.classList.remove('on'),2400)}
function egg(k,m){if(eggs.has(k))return;eggs.add(k);say(m);const e=$('#eg');if(e)e.textContent=eggs.size+' de 4';if(k==='cine'){scr.classList.add('cine');setTimeout(()=>scr.classList.remove('cine'),3500)}if(k==='lock')$('#lt').classList.add('sh');persist()}
const link=id=>location.href.split('#')[0]+(id?'#'+id:'');
function copy(id){const u=link(id);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>say('Enlace copiado'),()=>say(u))}
let readingHistory=false;
function sh(id){if(readingHistory||location.hash===(id?'#'+id:''))return;history.pushState(null,'',link(id))}
function fromHash(){readingHistory=true;try{const id=location.hash.slice(1);if(APPS.includes(id)){if(id!==cur)openApp(id)}else if(cur)goHome()}finally{readingHistory=false}}
function persist(){try{localStorage.setItem('bcm.os.preferences',JSON.stringify({wp:+scr.dataset.wp,br:ST.br,lite:ST.lite,eggs:[...eggs]}))}catch{}}
function sync(){const c=n=>scr.classList.contains(n),lk=c('lk'),ov=c('sr-on')||c('sw-on')||c('p-np')||c('p-cc');
 lock.inert=!lk;home.inert=dock.inert=$('#pill').inert=lk||!!cur||ov;$('#srch').inert=!c('sr-on');$('#sw').inert=!c('sw-on');$('#np').inert=!c('p-np');$('#cc').inert=!c('p-cc');
 APPS.forEach(i=>{$('#a-'+i).inert=cur!==i||ov||lk});$$('.sb button').forEach(b=>b.inert=lk);$('#hb').inert=lk;document.body.classList.toggle('lite',ST.lite);scr.classList.toggle('torch',ST.torch);$('#dim').style.opacity=(100-ST.br)/100;
 $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',!!ST[b.dataset.t]));$$('[data-wp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wp===scr.dataset.wp));$$('[data-br]').forEach(i=>i.value=ST.br);syncLab()}
function restoreFocus(){(cur?$('#a-'+cur+' .sc'):$('#pill')).focus({preventScroll:true})}
function closeAll(){['sr-on','sw-on','p-np','p-cc'].forEach(n=>scr.classList.remove(n))}
function unlock(){scr.classList.remove('lk');sync();home.focus({preventScroll:true})}
function render(id,v){if(id==='lab'){cancelAnimationFrame(labFrame);labResume=null;stopReaction?.();stopReaction=null;}const a=$('#a-'+id),s=$('.sc',a);view[id]=v||'';s.innerHTML=(v?'<button class="bk" data-back>‹ Atrás</button>':'')+V[id](v||'');s.scrollTop=0;if(id==='lab'&&v==='cristal')orb($('.arena',s));if(id==='lab'&&v==='reflejos')react($('.arena',s));sync()}
function closeApp(){if(!cur)return;const a=$('#a-'+cur);a.classList.remove('open');cur=null;scr.classList.remove('inapp');sh('');sync()}
function openApp(id,el){if(!APPS.includes(id))return;closeAll();unlock();const a=$('#a-'+id);
 if(!a.dataset.r){render(id);a.dataset.r=1}
 if(cur&&cur!==id)$('#a-'+cur).classList.remove('open');
 rec=[id,...rec.filter(x=>x!==id)];const s=scr.getBoundingClientRect(),r=(el&&el.isConnected?el:home).getBoundingClientRect();
 a.style.transformOrigin=el?`${r.left+r.width/2-s.left}px ${r.top+r.height/2-s.top}px`:'50% 85%';
 a.getBoundingClientRect();a.classList.add('open');scr.classList.add('inapp');cur=id;sh(id);sync();$('.sc',a).focus({preventScroll:true})}
function goHome(){closeAll();closeApp();sync();$('#pill').focus({preventScroll:true})}
function kill(id){rec=rec.filter(x=>x!==id);const a=$('#a-'+id);delete a.dataset.r;if(cur===id)closeApp();switchOpen()}
function switchOpen(){closeAll();if(cur)closeApp();$('#cards').innerHTML=rec.length?rec.map(id=>`<div class="cd" tabindex="0" role="button" data-card="${id}" aria-label="Abrir ${plain(id)}">${tile(id)}<span>${N[id]}</span><button class="x" data-kill="${id}" aria-label="Cerrar ${plain(id)}">✕</button></div>`).join(''):'<p class="mu c">Sin aplicaciones recientes</p>';scr.classList.add('sw-on');sync();$('#sw').focus({preventScroll:true})}
function pan(id){const was=scr.classList.contains('p-'+id);closeAll();if(!was)scr.classList.add('p-'+id);sync();if(!was)$('#'+id).focus({preventScroll:true});else restoreFocus()}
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
/* BCM Lab */
let labFrame=0,labResume=null,stopReaction=null;
function labVisible(box){return !document.hidden && box.isConnected && cur==='lab' && !$('#a-lab').inert}
function resumeLab(){cancelAnimationFrame(labFrame);if(labResume)labFrame=requestAnimationFrame(labResume)}
function syncLab(){resumeLab();stopReaction?.()}
document.addEventListener('visibilitychange',syncLab);
function orb(box){const b=$('.orb',box),h=$('#hits');let x=40,y=20,vx=3,vy=0,d=null,n=0;
 b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;b.setPointerCapture(e.pointerId);d={id:e.pointerId,ox:e.clientX-x,oy:e.clientY-y,lx:e.clientX,ly:e.clientY}};
 b.onpointermove=e=>{if(d?.id!==e.pointerId)return;vx=(e.clientX-d.lx)*.9;vy=(e.clientY-d.ly)*.9;d.lx=e.clientX;d.ly=e.clientY;x=e.clientX-d.ox;y=e.clientY-d.oy};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(d?.id===e.pointerId)d=null};
 const bn=v=>{if(Math.abs(v)>2){n++;h.textContent='Rebotes: '+n;if(n===15)egg('orb','Descubrimiento: la esfera aprobó física')}return -v*.85};
 labResume=function f(){if(!box.isConnected)return;if(!labVisible(box))return;const W=Math.max(0,box.clientWidth-68),H=Math.max(0,box.clientHeight-68);
  if(!d){x+=vx;y+=vy;vy+=.4;vx*=.995;if(x<0){x=0;vx=bn(vx)}if(x>W){x=W;vx=bn(vx)}if(y<0){y=0;vy=bn(vy)}if(y>H){y=H;vy=Math.abs(vy)>2?bn(vy):0}}
  b.style.transform=`translate(${x}px,${y}px)`;labFrame=requestAnimationFrame(f)};resumeLab()}
function react(box){const t=$('.tgt',box),o=$('#out');let st,on=false,best=null,tm;const set=(f,ms)=>{clearTimeout(tm);tm=setTimeout(f,ms)};
 const arm=()=>{if(!labVisible(box))return;on=false;t.className='tgt';o.textContent='Espera la luz…';set(()=>{if(!labVisible(box))return;on=true;t.classList.add('lit');st=performance.now()},800+Math.random()*2200)};
 t.onclick=()=>{if(on){const ms=Math.round(performance.now()-st);best=best===null?ms:Math.min(best,ms);o.textContent=ms+' ms · mejor '+best+' ms';on=false;t.className='tgt';set(arm,1300)}else{o.textContent='Muy pronto. Otra vez.';set(arm,900)}};stopReaction=()=>{if(!labVisible(box)){clearTimeout(tm);tm=0;on=false;t.className='tgt'}else if(!tm)arm()};arm()}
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
drag(lock,(dx,dy,t)=>{if(dy<-50)unlock();else if(Math.abs(dy)<8&&t.closest('.lt')){clearTimeout(lt);if(++lc>=3){lc=0;egg('lock','Descubrimiento: reloj de plata')}lt=setTimeout(()=>lc=0,900)}});
$('#go').addEventListener('click',unlock);
drag($('#hb'),(dx,dy)=>{if(Math.abs(dy)<8&&Math.abs(dx)<8){const n=Date.now();if(n-last<320)switchOpen();else goHome();last=n}else if(dy<-130)switchOpen();else if(dy<-25)goHome()});
$('#hb').addEventListener('click',e=>{if(e.detail===0)goHome()});
[['b1','np'],['b2','cc']].forEach(([b,p])=>{drag($('#'+b),(dx,dy)=>{if(dy>20||Math.abs(dy)<8)pan(p)});$('#'+b).addEventListener('click',e=>{if(e.detail===0)pan(p)})});
['g1','g2'].forEach(g=>drag($('#'+g),(dx,dy)=>{if(dy<-25||Math.abs(dy)<8)closeAll(),sync(),restoreFocus()}));
drag(home,(dx,dy)=>{if(dy>70&&Math.abs(dx)<60)srch()},0);
let cs=null;const cards=$('#cards');
cards.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-card]');cs=e.isPrimary&&c&&!e.target.closest('[data-kill]')?{c,id:e.pointerId,x:e.clientX,y:e.clientY}:null});
cards.addEventListener('pointerup',e=>{if(cs?.id!==e.pointerId)return;const dy=e.clientY-cs.y,dx=e.clientX-cs.x,id=cs.c.dataset.card;if(dy<-70&&Math.abs(dx)<50)kill(id);else if(Math.abs(dx)<10&&Math.abs(dy)<10)openApp(id,cs.c);cs=null});
cards.addEventListener('pointercancel',()=>cs=null);
cards.addEventListener('keydown',e=>{const c=e.target.closest('[data-card]');if(!c)return;if(e.key==='Enter')openApp(c.dataset.card,c);if(e.key==='Delete'||e.key==='Backspace')kill(c.dataset.card)});
$('#sw').addEventListener('click',e=>{if(e.target.id==='sw'||e.target.id==='cards')goHome()});
$('#scrim').onclick=()=>{closeAll();sync();restoreFocus()};$('#pill').onclick=srch;
/* delegación */
scr.addEventListener('click',e=>{const t=e.target.closest('[data-open],[data-back],[data-view],[data-tab],[data-wp],[data-t],[data-live],[data-copy],[data-share],[data-kill],[data-ver]');if(!t)return;const d=t.dataset;
 if(d.open!==undefined)openApp(d.open,t);else if(d.back!==undefined)render(cur,'');else if(d.view!==undefined)render(cur,d.view);
 else if(d.tab){const a=t.closest('.app');$$('[data-tab]',a).forEach(b=>b.classList.toggle('on',b===t));$$('[data-pane]',a).forEach(p=>p.hidden=p.dataset.pane!==d.tab)}
 else if(d.wp!==undefined){scr.dataset.wp=d.wp;sync();persist()}
 else if(d.t){if(d.t==='wp')scr.dataset.wp=(+scr.dataset.wp+1)%4;else if(d.t==='link')copy(cur||'');else ST[d.t]=!ST[d.t];sync();persist()}
 else if(d.live)live(t.closest('.app').querySelector('#pv,#bw'),d.live);
 else if(d.copy!==undefined)copy(d.copy);else if(d.share!==undefined){navigator.share?navigator.share({title:'BCM OS',url:link('')}).catch(()=>{}):copy('')}
 else if(d.kill)kill(d.kill);
 else if(d.ver!==undefined){ver=(ver||0)+1;if(ver>=5)egg('cine','Descubrimiento: modo cine')}});
let ver=0;
scr.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-br]')){ST.br=+t.value;sync();persist()}if(t.id==='q'){const q=norm(t.value.trim());fill(q);if(q==='bcm'){egg('bcm','Descubrimiento: hola, BCM');scr.dataset.wp=(+scr.dataset.wp+1)%4;sync();persist()}}});
scr.addEventListener('submit',e=>{e.preventDefault();if(!e.target.matches('[data-url]'))return;let v=$('#u').value.trim();if(!v)return;if(!/^https?:\/\//i.test(v))v='https://'+v;try{v=new URL(v).href}catch(x){return say('Dirección no válida')}live($('#bw'),v)});
addEventListener('keydown',e=>{const c=n=>scr.classList.contains(n),inp=/INPUT|TEXTAREA/.test(e.target.tagName);
 if(c('lk')){if(e.key==='Enter'){e.preventDefault();unlock()}return}
 if(e.key==='Enter'&&e.target.id==='q'){const b=$('#res [data-open]');if(b)b.click();return}
 if(e.key==='Escape'){if(c('sr-on')||c('sw-on')||c('p-np')||c('p-cc')){closeAll();sync();restoreFocus()}else if(cur&&view[cur])render(cur,'');else goHome();return}
 if(inp||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='h')goHome();else if(k==='r')switchOpen();else if(k==='/'){e.preventDefault();srch()}else if(k==='n')pan('np');else if(k==='c')pan('cc')});
let raf=0;addEventListener('pointermove',e=>{if(raf||ST.lite||e.pointerType!=='mouse'||!matchMedia('(min-width:601px)').matches)return;raf=requestAnimationFrame(()=>{raf=0;const r=scr.getBoundingClientRect();scr.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');scr.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')})});
/* arranque */
$('#grid').innerHTML=G.map(i=>`<button class="ic" data-open="${i}">${tile(i)}<span>${N[i]}</span></button>`).join('');
dock.innerHTML=D.map(i=>`<button class="ic" data-open="${i}" aria-label="${plain(i)}">${tile(i)}</button>`).join('');
APPS.forEach(i=>{const a=document.createElement('div');a.className='app';a.id='a-'+i;a.setAttribute('role','dialog');a.setAttribute('aria-label',plain(i));a.innerHTML='<div class="sc" tabindex="-1"></div>';$('#apps').appendChild(a)});
function tick(){const d=new Date(),t=d.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false}),f=d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
 $('#clk').textContent=t;$('#lt').textContent=t;$('#wt').textContent=t;$('#ld').textContent=f;$('#wd').textContent=f}
tick();setInterval(tick,15000);
if(matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.hardwareConcurrency||8)<=2)ST.lite=true;

try{
 const saved=JSON.parse(localStorage.getItem('bcm.os.preferences'));
 if(saved){
  if(Number.isInteger(saved.wp)&&saved.wp>=0&&saved.wp<4)scr.dataset.wp=saved.wp;
  if(Number.isFinite(saved.br))ST.br=Math.max(30,Math.min(100,saved.br));
  if(typeof saved.lite==='boolean')ST.lite=saved.lite;
  if(Array.isArray(saved.eggs))for(const id of saved.eggs)if(['lock','orb','cine','bcm'].includes(id))eggs.add(id);
  if(eggs.has('lock'))$('#lt').classList.add('sh');
 }
}catch{}
addEventListener('hashchange',fromHash);addEventListener('popstate',fromHash);sync();fromHash();
})();
