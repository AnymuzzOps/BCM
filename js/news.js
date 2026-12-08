const feed='https://raw.githubusercontent.com/AnymuzzOps/BCM/bcm-news-data/news.json';
const key='bcm.news.cache.chile';
const freshness=15*60*1000;
const date=new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short'});
const today=new Intl.DateTimeFormat('es-CL',{dateStyle:'full'});

export function newsView(){
 return `<header class="news-header"><h2>Noticias</h2><p class="mu">${today.format(new Date())}</p>
 <button type="button" class="btn" data-news-refresh>Actualizar</button></header>
 <p class="mu" data-news-status role="status"></p><div data-news-feed></div>
 <button class="btn" data-news-more hidden>Ver más noticias</button>`;
}

export function createNews(){
 let root,shown=0, timer, observer, pending, failed=false, cached;
 let detach=()=>{};
 try{cached=JSON.parse(localStorage.getItem(key))}catch{}
 function list(count){
  if(!root)return;
  const box=root.querySelector('[data-news-feed]');
  const items=cached?.articles||[];
  for(const [index,item] of items.slice(shown,shown+count).entries()){
   let url;
   try{url=new URL(item.url);if(url.protocol!=='https:')continue}catch{continue}
   const card=document.createElement('article');
   card.className='news-card glass';
   if(shown+index===0)card.classList.add('featured');
   const meta=document.createElement('small');
   meta.textContent=[item.category,item.source].filter(Boolean).join(' · ');
   const headline=document.createElement('a');
   headline.href=url.href;headline.target='_blank';headline.rel='noopener noreferrer';headline.textContent=item.title;
   card.append(meta,headline);
   if(item.description){
    const summary=document.createElement('p');summary.textContent=item.description;card.append(summary);
   }
   const time=document.createElement('time');
   if(Number.isFinite(Date.parse(item.published||item.detected))){
    time.dateTime=item.published||item.detected;
    time.textContent=`${item.published?'Publicada':'Detectada'} · ${date.format(new Date(time.dateTime))}`;
   }
   card.append(time);box.append(card);
  }
  shown=Math.min(items.length,shown+count);
  root.querySelector('[data-news-more]').hidden=shown>=items.length;
 }
 function status(){
  if(!root)return;
  root.querySelector('[data-news-status]').textContent=pending?'Cargando noticias…':
   failed?(cached?.articles?.length?'No se pudo actualizar. Se muestra la última edición disponible.':'Noticias no disponibles. Intenta actualizar en unos minutos.'):
   cached?.updated?`Selección destacada · ${date.format(new Date(cached.updated))}`:'';
 }
 function refresh(force=false){
  if(pending)return;
  if(!force&&cached&&Date.now()-cached.saved<freshness){status();return}
  pending=fetch(feed,{cache:force?'reload':'default',signal:AbortSignal.timeout(12000)})
   .then(response=>{if(!response.ok)throw new Error('feed');return response.json()})
   .then(data=>{
    if(data.edition!=='chile'||!Array.isArray(data.articles)||!data.articles.length||!Number.isFinite(Date.parse(data.updated)))throw new Error('data');
    const previous=cached?.updated;cached={...data,saved:Date.now()};failed=false;
    try{localStorage.setItem(key,JSON.stringify(cached))}catch{}
    if(root&&(!shown||previous!==cached.updated)){
     const count=Math.max(shown,9);shown=0;root.querySelector('[data-news-feed]').replaceChildren();list(count);
    }
   }).catch(()=>{failed=true}).finally(()=>{pending=null;status()});
  status();
 }
 return {
  watch(next){
   if(root===next)return;
   detach();clearInterval(timer);observer?.disconnect();root=next;
   if(!root)return;
   const section=root, more=root.querySelector('[data-news-more]');
   const handlers=new AbortController(),{signal}=handlers;
   let pull;
   detach=()=>handlers.abort();
   section.querySelector('[data-news-refresh]').addEventListener('click',()=>refresh(true),{signal});
   more.addEventListener('click',()=>list(9),{signal});
   if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))list(9)},{root:section,rootMargin:'80px'});
    observer.observe(more);
   }
   section.addEventListener('touchstart',event=>{
    pull=section.scrollTop<=0&&event.touches.length===1?event.touches[0]:null;
   },{passive:true,signal});
   section.addEventListener('touchend',event=>{
    const end=event.changedTouches[0];
    if(pull&&end.clientY-pull.clientY>70&&Math.abs(end.clientX-pull.clientX)<45&&section.scrollTop<=0)refresh(true);
    pull=null;
   },{passive:true,signal});
   section.addEventListener('touchcancel',()=>{pull=null},{passive:true,signal});
   section.querySelector('[data-news-feed]').replaceChildren();shown=0;list(9);
   refresh();timer=setInterval(refresh,freshness);
  },
 };
}
