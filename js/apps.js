import { clockFace, worldClock, paintClock, paintHands } from './world-clock.js';
import { arcadeView } from './arcade.js';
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
 instagram: ['Instagram',()=>`<div class="instagram-profile glass"><p class="instagram-name">Instagram</p><h2>Benjamín Corrales Mira</h2><p class="mu">Perfil profesional</p>${instagramProfile
 ? `<a class="btn instagram-action" href="${instagramProfile.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Abrir perfil en Instagram ↗</a>`
 : '<button class="btn instagram-action" disabled>Abrir perfil en Instagram</button><p class="mu">Enlace del perfil pendiente de configurar.</p>'}</div>`],
 reloj: ['Reloj',()=>`<h2>Reloj</h2>${clockFace()}${worldClock()}`],
 juegos: ['Juegos',arcadeView],
 store: ['Proyectos',()=>'<h2>Proyectos</h2><article class="store"><img src="./images/myr-portada.webp" alt="Portada de M&amp;R Consultores" width="1120" height="526" loading="lazy"><p class="mu">Página web corporativa</p><h3>M&amp;R Consultores</h3><p>Asesoría contable, tributaria y laboral. Presentación de servicios, navegación y acceso al sitio oficial.</p><button class="btn pri" data-open="mr">Abrir aplicación</button><a class="btn" href="https://myrconsultores.cl/" target="_blank" rel="noopener noreferrer">Sitio oficial ↗</a></article>'],
};

export function createClock() {
 let interval, frame;
 return {
  watch(root){
   clearInterval(interval);cancelAnimationFrame(frame);
   if(!root)return;
   const face=root.querySelector('.clock-face');
   const quiet=()=>document.body.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches;
   let second;
   const update=()=>{
    const now=new Date(), nextSecond=Math.floor(now.getTime()/1000);
    if(nextSecond===second)return;
    second=nextSecond;paintClock(root,now);
    if(quiet())paintHands(face,now);
   };
   const animate=()=>{if(!quiet())paintHands(face,new Date());frame=requestAnimationFrame(animate)};
   update();interval=setInterval(update,250);
   if(!quiet())frame=requestAnimationFrame(animate);
  },
 };
}
