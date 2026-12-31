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

const projectCategories = [
 {id:'own', render:ownProject, title:'Proyectos propios', singular:'propio', plural:'propios'},
 {id:'commercial', render:commercialProject, title:'Proyectos comerciales', singular:'comercial', plural:'comerciales'},
 {id:'demo', render:demoProject, title:'Conceptos y demostraciones', singular:'demo', plural:'demos'},
];

export const projects = [
 {
  category:'own', name:'Vitrinea Chile', label:'Activo · En producción',
  url:'https://vitrineachile.pages.dev/#/',
  description:'Plataforma digital gratuita que conecta emprendimientos chilenos con potenciales clientes, impulsando su visibilidad y el comercio local',
  logo:'./images/vitrinea-brand.webp',
  desktop:'./images/vitrinea-desktop.png', mobile:'./images/vitrinea-mobile.png',
 },
 {
  category:'commercial', app:'mr', name:'M&R Consultores', url:'https://myrconsultores.cl/',
  summary:'Proyecto web · myrconsultores.cl',
  description:'Asesoría contable, tributaria y laboral. Presentación de servicios, navegación y acceso al sitio oficial.',
  preview:'./images/myr-portada.webp',
 },
 {
  category:'demo', name:'Saltapark', label:'Demo de desarrollo web · Arriendo de juegos inflables',
  url:'https://benjaminacm.github.io/Saltapark/',
  description:'Demostración de una página web para arriendo de juegos inflables, con catálogo interactivo, filtros de búsqueda, paquetes para celebraciones y una experiencia adaptable a computadores y dispositivos móviles.',
  logo:'./images/saltapark-mark.svg',
  desktop:'./images/saltapark-desktop.webp', mobile:'./images/saltapark-mobile.webp',
 },
 {
  category:'demo', name:'Sushi', label:'Demo gastronómica', url:'https://benjaminacm.github.io/Sushi/',
  description:'Demostración de diseño y desarrollo web gastronómico. Presenta una carta adaptable de sushi y ceviches, con categorías de productos y un carrito para armar y revisar un pedido.',
  logo:'./images/sushi-mark.svg',
  desktop:'./images/sushi-desktop.webp', mobile:'./images/sushi-mobile.webp',
 },
 {
  category:'demo', name:'AURÉA Joyas', label:'Demo de comercio electrónico',
  url:'https://benjaminacm.github.io/Joyeria/',
  description:'Demostración de comercio electrónico de joyería con diseño editorial premium. Organiza el catálogo por tipo de pieza y destaca las colecciones dorada y plateada en una experiencia adaptable a escritorio y móvil.',
  logo:'./images/aurea-mark.svg',
  desktop:'./images/aurea-desktop.webp', mobile:'./images/aurea-mobile.webp',
 },
];

export function portfolioSummary(){
 return projectCategories.map(({id,singular,plural})=>{
  const count=projects.filter(project=>project.category===id).length;
  return count+' '+(count===1?singular:plural);
 }).join(' · ');
}

function commercialProject(project){
 return `<article class="store"><img src="${project.preview}" alt="Portada de ${project.name}" width="1120" height="526" loading="lazy"><p class="mu">Página web corporativa</p><h3>${project.name}</h3><p>${project.description}</p><button class="btn pri" data-open="${project.app}">Abrir aplicación</button><a class="btn" href="${project.url}" target="_blank" rel="noopener noreferrer">Sitio oficial ↗</a></article>`;
}

function ownProject(project){
 return `<article class="portfolio-card glass-enhanced">
  <header><img src="${project.logo}" width="44" height="44" alt=""><div><h3>${project.name}</h3><p class="mu">${project.label}</p></div></header>
  <p>${project.description}</p>
  <div class="portfolio-shots vitrinea-shots">
   <figure>
    <a href="${project.desktop}" target="_blank" rel="noopener noreferrer"><img src="${project.desktop}" width="1905" height="2433" loading="lazy" alt="Ver captura completa de Vitrinea Chile en escritorio"></a>
    <figcaption>Escritorio</figcaption>
   </figure>
   <figure>
    <a href="${project.mobile}" target="_blank" rel="noopener noreferrer"><img src="${project.mobile}" width="804" height="7352" loading="lazy" alt="Ver captura completa de Vitrinea Chile en móvil"></a>
    <figcaption>Móvil</figcaption>
   </figure>
  </div>
  <a class="btn pri" href="${project.url}" target="_blank" rel="noopener noreferrer">Visitar Vitrinea</a>
 </article>`;
}

function demoProject(project){
 return `<article class="portfolio-card portfolio-demo glass-enhanced">
  <header><img src="${project.logo}" width="44" height="44" alt=""><div><h3>${project.name}</h3><p class="mu">${project.label}</p></div></header>
  <p>${project.description}</p>
  <div class="portfolio-shots">
   <figure><img src="${project.desktop}" width="1200" height="750" loading="lazy" alt="Portada de ${project.name} en escritorio"><figcaption>Escritorio</figcaption></figure>
   <figure><img src="${project.mobile}" width="390" height="664" loading="lazy" alt="Portada de ${project.name} en móvil"><figcaption>Móvil</figcaption></figure>
  </div>
  <a class="btn pri" href="${project.url}" target="_blank" rel="noopener noreferrer">Explorar demo</a>
 </article>`;
}

function portfolioView(){
 return '<h2>Proyectos</h2>'+projectCategories.map(({id,title,render})=>`<section class="portfolio-category" aria-labelledby="portfolio-${id}">
  <h3 id="portfolio-${id}">${title}</h3>
  ${projects.filter(project=>project.category===id).map(render).join('')}
 </section>`).join('');
}

export const additions = {
 instagram: ['Instagram',()=>`<div class="instagram-profile glass"><p class="instagram-name">Instagram</p><h2>Benjamín Corrales Mira</h2><p class="mu">Perfil profesional</p>${instagramProfile
 ? `<a class="btn instagram-action" href="${instagramProfile.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Abrir perfil en Instagram ↗</a>`
 : '<button class="btn instagram-action" disabled>Abrir perfil en Instagram</button><p class="mu">Enlace del perfil pendiente de configurar.</p>'}</div>`],
 reloj: ['Reloj',()=>`<h2>Reloj</h2>${clockFace()}${worldClock()}`],
 juegos: ['Juegos',arcadeView],
 store: ['Proyectos',portfolioView],
 'agent-studio': ['BCM AGENT STUDIO',()=>`
  <section class="agent-access">
   <h2>BCM Agent Studio</h2>
   <p class="mu">Agencia digital privada · Nueve agentes</p>
   <p>Organiza campañas, crea Reels y carruseles y revisa tu calendario. El publicador funciona en simulación.</p>
   <p>En el equipo de producción abre INICIAR.bat de Creator Studio y entra con tu cuenta local.</p>
   <a class="btn pri" href="http://127.0.0.1:18780/agents" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Abrir Agent Studio ↗</a>
   <p class="mu">Conexión sin comprobar. Si el navegador bloquea el enlace, abre <code>http://127.0.0.1:18780/agents</code> en ese equipo. Acceso remoto desactivado.</p>
  </section>`],
 'creator-studio': ['BCM CREATOR STUDIO VIDEOS',()=>`
  <section class="creator-access">
   <h2>BCM CREATOR STUDIO VIDEOS</h2>
   <p class="mu">Estudio privado de vídeo · Motor local</p>
   <p>Abre INICIAR.bat en el equipo de producción. Después, entra en el estudio desde este mismo equipo.</p>
   <a class="btn" href="http://127.0.0.1:18780/" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Abrir estudio ↗</a>
   <p class="mu">Conexión sin comprobar. Si el navegador bloquea el enlace, abre <code>http://127.0.0.1:18780/</code> en otra pestaña. El acceso remoto está desactivado.</p>
  </section>`],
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
