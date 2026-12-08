const cities = [
 ['Santiago','Chile','America/Santiago'], ['Nueva York','Estados Unidos','America/New_York'],
 ['Londres','Reino Unido','Europe/London'], ['Madrid','España','Europe/Madrid'],
 ['París','Francia','Europe/Paris'], ['Dubái','Emiratos Árabes Unidos','Asia/Dubai'],
 ['Tokio','Japón','Asia/Tokyo'], ['Seúl','Corea del Sur','Asia/Seoul'], ['Sídney','Australia','Australia/Sydney'],
 ['Ciudad de México','México','America/Mexico_City'], ['Buenos Aires','Argentina','America/Argentina/Buenos_Aires'],
 ['Bogotá','Colombia','America/Bogota'], ['Los Ángeles','Estados Unidos','America/Los_Angeles'],
 ['Singapur','Singapur','Asia/Singapore'], ['Nueva Delhi','India','Asia/Kolkata'],
];
const key = 'bcm.clock.cities';
const timeOptions = {hour:'2-digit',minute:'2-digit',hourCycle:'h23'};
const localTime = new Intl.DateTimeFormat('es-CL',{...timeOptions,second:'2-digit'});
const dateFormat = new Intl.DateTimeFormat('es-CL',{dateStyle:'full'});
const formatters = new Map(cities.map(([, , zone])=>[zone,new Intl.DateTimeFormat('es-CL',{...timeOptions,timeZone:zone})]));
const offsetFormatters = new Map(cities.map(([, , zone])=>[zone,new Intl.DateTimeFormat('en',{timeZone:zone,timeZoneName:'longOffset'})]));
let selected = cities.slice(0,9).map(([, , zone])=>zone);
try {
 const saved = JSON.parse(localStorage.getItem(key));
 if(Array.isArray(saved)) selected = [...new Set(saved.filter(zone=>formatters.has(zone)))];
} catch {}

export function clockFace() {
 return `<section class="clock-local glass" aria-label="Hora local">
  <div class="clock-face" aria-hidden="true">
   ${Array.from({length:60},(_,i)=>`<i class="clock-mark${i%5?'':' major'}" style="--angle:${i*6}deg"></i>`).join('')}
   <span class="clock-hand hour"></span><span class="clock-hand minute"></span><span class="clock-hand second"></span><span class="clock-pin"></span>
  </div><time data-local-clock></time><p class="mu" data-local-date></p>
 </section>`;
}

export function worldClock() {
 const available = cities.filter(([, , zone])=>!selected.includes(zone));
 return `<section class="world-clock"><h3>Reloj mundial</h3>
  <form data-city-form><label><span>Agregar ciudad</span><select name="zone" required${available.length?'':' disabled'}>
   <option value="">Seleccionar ciudad</option>${available.map(([city,country,zone])=>`<option value="${zone}">${city}, ${country}</option>`).join('')}
  </select></label><button class="btn"${available.length?'':' disabled'}>Agregar</button></form>
  <div class="world-grid">${selected.map(zone=>{
   const [city,country] = cities.find(([, , id])=>id===zone);
   return `<article class="world-city glass" data-zone="${zone}"><div><b>${city}</b><small>${country}</small></div>
    <time></time><small data-city-info></small><button type="button" data-city-remove="${zone}" aria-label="Eliminar ${city}">×</button></article>`;
  }).join('')}</div>${selected.length?'':'<p class="mu">Agrega una ciudad para consultar su hora local.</p>'}</section>`;
}

export function updateCities(zone, add) {
 if(add && formatters.has(zone) && !selected.includes(zone)) selected.push(zone);
 if(!add) selected = selected.filter(id=>id!==zone);
 try {localStorage.setItem(key,JSON.stringify(selected))} catch {}
}

export function paintClock(root, now) {
 root.querySelector('[data-local-clock]').textContent=localTime.format(now);
 root.querySelector('[data-local-date]').textContent=dateFormat.format(now);
 for(const card of root.querySelectorAll('[data-zone]')){
  const zone=card.dataset.zone;
  const time=formatters.get(zone).format(now);
  const offset=offsetFormatters.get(zone).formatToParts(now).find(p=>p.type==='timeZoneName').value;
  const match=/([+-])(\d{2}):(\d{2})/.exec(offset);
  const minutes=match?(match[1]==='-'?-1:1)*(+match[2]*60 + +match[3]):0;
  const difference=minutes+now.getTimezoneOffset();
  const hours=Math.floor(Math.abs(difference)/60), remainder=Math.abs(difference)%60;
  const delta=difference?`${difference>0?'+':'−'}${hours?hours+' h':''}${remainder?(hours?' ':'')+remainder+' min':''}`:'Misma hora';
  const hour=Number(time.split(':')[0]);const day=hour>=6&&hour<18;
  card.querySelector('time').textContent=time;
  card.querySelector('[data-city-info]').textContent=`${day?'☀ Día':'☾ Noche'} · ${delta}`;
 }
}

export function paintHands(face, now) {
 const seconds=now.getSeconds()+now.getMilliseconds()/1000;
 const minutes=now.getMinutes()+seconds/60;
 face.style.setProperty('--hour',`${(now.getHours()+minutes/60)*30}deg`);
 face.style.setProperty('--minute',`${minutes*6}deg`);
 face.style.setProperty('--second',`${seconds*6}deg`);
}
