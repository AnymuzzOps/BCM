import { clockFace, worldClock, paintClock, paintHands } from './world-clock.js';
import { arcadeView } from './arcade.js';
const fmt = seconds => [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
// Completa este valor con la URL HTTPS del perfil profesional.
const instagramUrl = 'https://www.instagram.com/ia.bcm?dmpr=NDg4OWhydG5nbWFt&';
export const instagramProfile = resolveInstagramProfile(instagramUrl);

function resolveInstagramProfile(value) {
 try {
  const url = new URL(value);
  return url.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(url.hostname)
   ? url.href : '';
 } catch {
  return '';
 }
}

export const projects = [
 {app:'mr',name:'M&R Consultores',url:'https://myrconsultores.cl/',summary:'Proyecto web · myrconsultores.cl'},
];

export const additions = {
 instagram: ['Instagram','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r=".7"/>',()=>`<div class="instagram-profile glass"><p class="instagram-name">Instagram</p><h2>Benjamín Corrales Mira</h2><p class="mu">Perfil profesional</p>${instagramProfile
 ? `<a class="btn instagram-action" href="${instagramProfile.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Abrir perfil en Instagram ↗</a>`
 : '<button class="btn instagram-action" disabled>Abrir perfil en Instagram</button><p class="mu">Enlace del perfil pendiente de configurar.</p>'}</div>`],
 mensajes: ['Mensajes','<path d="M3 5h18v12H9l-5 4v-4H3z"/>',()=>'<h2>Mensajes</h2><p>Los canales de contacto profesional aún no están habilitados.</p><button class="btn pri" data-open="contacto">Ver Contacto</button><button class="btn" data-copy="">Copiar enlace</button>'],
 reloj: ['Reloj','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',()=>`<h2>Reloj</h2>${clockFace()}${worldClock()}<section class="clock-tools"><h3>Cronómetro</h3><output data-clock="stopwatch">00:00:00</output><div><button class="btn" data-time="start">Iniciar o pausar</button><button class="btn" data-time="reset">Reiniciar</button></div><h3>Temporizador</h3><label>Minutos <input data-minutes type="number" min="1" max="180" value="5"></label><output data-clock="timer">00:00:00</output><div><button class="btn" data-time="timer">Iniciar</button><button class="btn" data-time="cancel">Cancelar</button></div></section>`],
 juegos: ['Juegos','<path d="M7 8h10a4 4 0 0 1 4 3l1 4a2 2 0 0 1-3.4 1.8L16.5 15h-9l-2.1 1.8A2 2 0 0 1 2 15l1-4a4 4 0 0 1 4-3Z"/><path d="M6 12h4m-2-2v4m7-2h.01m3 1h.01"/>',arcadeView],
 store: ['BCM Store','<path d="M4 8h16l1 12H3zM8 8V6a4 4 0 0 1 8 0v2"/>',()=>'<h2>BCM Store</h2><article class="store"><img src="./images/myr-portada.webp" alt="Portada de M&amp;R Consultores" width="1120" height="526" loading="lazy"><p class="mu">Página web corporativa</p><h3>M&amp;R Consultores</h3><p>Asesoría contable, tributaria y laboral. Presentación de servicios, navegación y acceso al sitio oficial.</p><button class="btn pri" data-open="mr">Abrir aplicación</button><a class="btn" href="https://myrconsultores.cl/" target="_blank" rel="noopener noreferrer">Sitio oficial ↗</a></article>'],
 sistema: ['Sistema','<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',()=>'<h2>Información del sistema</h2><p>BCM OS V1.1 · Portafolio de Benjamín Corrales Mira.</p><p class="mu">Aplicación web de escritorio y móvil. Las preferencias se guardan en este navegador cuando está disponible el almacenamiento local.</p><button class="btn" data-lock>Bloquear</button>'],
};

export function createClock(say) {
 let start=0, elapsed=0, deadline=0, timer, interval, frame;
 function paint(root){
  if(!root)return;
  root.querySelector('[data-clock=stopwatch]').textContent=fmt(Math.floor((elapsed+(start?Date.now()-start:0))/1000));
  root.querySelector('[data-clock=timer]').textContent=fmt(Math.max(0,Math.ceil((deadline-Date.now())/1000)));
 }
 return {
  watch(root){
   clearInterval(interval);cancelAnimationFrame(frame);
   if(!root)return;
   const face=root.querySelector('.clock-face');
   const quiet=()=>document.body.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches;
   let second;
   const update=()=>{
    const now=new Date(), nextSecond=Math.floor(now.getTime()/1000);
    paint(root);
    if(nextSecond===second)return;
    second=nextSecond;paintClock(root,now);
    if(quiet())paintHands(face,now);
   };
   const animate=()=>{if(!quiet())paintHands(face,new Date());frame=requestAnimationFrame(animate)};
   update();interval=setInterval(update,250);
   if(!quiet())frame=requestAnimationFrame(animate);
  },
  action(key,root){
   if(key==='start'){if(start){elapsed+=Date.now()-start;start=0}else start=Date.now()}
   if(key==='reset'){start=0;elapsed=0}
   if(key==='cancel'||key==='timer'){clearTimeout(timer);deadline=0}
   if(key==='timer'){
    const minutes=Number(root.querySelector('[data-minutes]').value);
    if(!Number.isFinite(minutes)||minutes<1||minutes>180)return say('Elige entre 1 y 180 minutos');
    deadline=Date.now()+minutes*60000;
    timer=setTimeout(()=>{deadline=0;say('Terminó el temporizador')},minutes*60000);
   }
   paint(root);
  },
 };
}
