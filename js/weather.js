const startCity={name:'Santiago',country:'Chile',lat:-33.4489,lon:-70.6693,zone:'America/Santiago'};
const key='bcm.weather';
const interval=30*60*1000;
const forecastApi='https://api.met.no/weatherapi/locationforecast/2.0/complete';
const sunApi='https://api.met.no/weatherapi/sunrise/3.0/sun';
const placeApi='https://nominatim.openstreetmap.org/search';
const formatDate=(zone,options)=>new Intl.DateTimeFormat('es-CL',{timeZone:zone,...options});
const coordinate=value=>Number(value).toFixed(4);
const id=city=>[coordinate(city.lat),coordinate(city.lon)].join(',');
const coords=city=>new URLSearchParams({lat:coordinate(city.lat),lon:coordinate(city.lon)});
const finite=Number.isFinite;
const complete=data=>finite(data?.current?.temp)&&Array.isArray(data.hours)&&Array.isArray(data.days)&&finite(data.updated);
const degrees=value=>finite(value)?Math.round(value)+'°':'—';
const measurement=(value,unit)=>finite(value)?Math.round(value)+unit:'No disponible';
const condition=code=>{
 if(!code)return ['—','Sin datos','cloud'];
 const c=code.toLowerCase();
 if(c.includes('thunder'))return ['⛈','Tormenta','storm'];
 if(c.includes('snow')||c.includes('sleet'))return ['❄','Nieve o aguanieve','snow'];
 if(c.includes('rain'))return ['☂','Lluvia','rain'];
 if(c.endsWith('_night'))return ['☾',c.includes('cloud')?'Nubes durante la noche':'Noche despejada','night'];
 if(c.includes('fog'))return ['≋','Niebla','cloud','fog'];
 if(c.includes('partly'))return ['⛅','Parcialmente nublado','cloud','partly'];
 if(c.includes('cloud'))return ['☁','Nublado','cloud'];
 return ['☀','Despejado','sun'];
};
const pointCode=point=>point?.data.next_1_hours?.summary.symbol_code||point?.data.next_6_hours?.summary.symbol_code||point?.data.next_12_hours?.summary.symbol_code;
const chance=point=>point?.data.next_1_hours?.details.probability_of_precipitation ?? point?.data.next_6_hours?.details.probability_of_precipitation;
const element=(selector,root)=>root.querySelector(selector);
function save(name,value){try{localStorage.setItem(name,JSON.stringify(value))}catch{}}
function load(name,fallback){try{return JSON.parse(localStorage.getItem(name))??fallback}catch{return fallback}}

function apparent(temp, humidity, wind) {
 if(!finite(temp)||!finite(humidity)||!finite(wind))return undefined;
 const vapor=humidity/100*6.105*Math.exp(17.27*temp/(237.7+temp));
 return temp+.33*vapor-.7*wind-4;
}

const calendar=zone=>new Intl.DateTimeFormat('en',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
function isoDay(time,formatter){
 const parts=formatter.formatToParts(time);
 return ['year','month','day'].map(type=>parts.find(p=>p.type===type).value).join('-');
}

function forecastDays(times,zone){
 const days=new Map(), date=calendar(zone);
 const hourAt=new Intl.DateTimeFormat('en',{timeZone:zone,hour:'numeric',hourCycle:'h23'});
 for(const point of times){
  const time=new Date(point.time),day=isoDay(time,date);
  const value=point.data.instant.details.air_temperature;
  if(!finite(value))continue;
  const details=point.data.next_6_hours?.details;
  const entry=days.get(day)||{time:point.time,min:Infinity,max:-Infinity,code:null};
  entry.min=Math.min(entry.min,value,details?.air_temperature_min??value);
  entry.max=Math.max(entry.max,value,details?.air_temperature_max??value);
  const hour=Number(hourAt.format(time));
  const distance=Math.abs(hour-12);
  if(pointCode(point)&&distance<(entry.distance??Infinity)){entry.code=pointCode(point);entry.distance=distance}
  days.set(day,entry);
  if(days.size>7)break;
 }
 return [...days.values()].slice(0,7);
}

async function json(url,params){
 const response=await fetch(`${url}?${params}`,{referrerPolicy:'origin',signal:AbortSignal.timeout(13000)});
 if(!response.ok)throw new Error(`HTTP ${response.status}`);
 return {body:await response.json(),expires:Date.parse(response.headers.get('Expires'))};
}

export function weatherView(){
 return `<section class="weather-view" data-weather-theme="cloud"><header><h2>Clima</h2>
 <form data-weather-search><label class="sr" for="bcm-city">Buscar ciudad</label><input id="bcm-city" name="city" type="search" placeholder="Buscar ciudad" maxlength="90" required><button class="btn">Buscar</button></form>
 <div class="weather-actions"><button class="btn" data-weather-location>Usar mi ubicación</button><button class="btn" data-weather-favorite aria-pressed="false">Guardar favorita</button></div></header>
 <p class="mu" data-weather-search-status role="status"></p><div data-weather-results></div><div data-weather-favorites></div>
 <p class="mu" data-weather-status role="status"></p><div data-weather-data></div>
 <footer class="weather-source">Pronóstico de <a href="https://www.met.no/en/free-meteorological-data" target="_blank" rel="noopener">MET Norway</a> · Lugares © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></footer></section>`;
}

export function createWeather(widget, onCurrentWeather){
 const storage=load(key,{});
 let city=storage.city||startCity, favorites=Array.isArray(storage.favorites)?storage.favorites:[], root, timer, active=false;
 const cached=new Map(Object.entries(load(key+'.data',{})));
 const pending=new Map();
 const searchCache=new Map(Object.entries(load(key+'.places',{})));
 let error=false, searchVersion=0, lastSearch=0, searchBusy=false;
 const node=(tag,text,className)=>{
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(className)el.className=className;
  return el;
 };
 const button=(text,action)=>{const el=node('button',text,'row');el.type='button';el.onclick=action;return el};
 function persist(){save(key,{city,favorites})}
 function choose(place){
  city=place;searchVersion++;searchBusy=false;error=false;persist();
  if(root){element('[data-weather-results]',root).replaceChildren();element('[data-weather-search-status]',root).textContent=''}
  paint();refresh();
 }
 function paint(){
  const data=cached.get(id(city));
  const current=data?.current, ready=complete(data);
  const [icon,label,theme,kind=theme]=condition(current?.code);
  widget.dataset.weatherTheme=theme;
  onCurrentWeather(current?.code ? kind : null, degrees(current?.temp));
  element('[data-weather-city]',widget).textContent=city.name;
  element('[data-weather-brief]',widget).textContent=current?`${icon} ${degrees(current.temp)}`:'—';
  element('[data-weather-widget-label]',widget).textContent=current?label:(error?'Sin conexión':'Ver pronóstico');
  element('[data-weather-range]',widget).textContent=data?.days?.length?`Máx. ${degrees(data.days[0].max)} · Mín. ${degrees(data.days[0].min)}`:'';
  if(!root)return;
  element('.weather-view',root).dataset.weatherTheme=theme;
  const star=element('[data-weather-favorite]',root),saved=favorites.some(place=>id(place)===id(city));
  star.setAttribute('aria-pressed',saved);
  star.textContent=saved?'Quitar favorita':'Guardar favorita';
  element('[data-weather-favorites]',root).replaceChildren(...favorites.map(place=>button(place.name,()=>choose(place))));
  element('[data-weather-status]',root).textContent=error?(data?'Sin conexión. Se muestran los últimos datos disponibles.':'No se pudo cargar el pronóstico.'):
   !ready?'Cargando pronóstico…':'';
  const box=element('[data-weather-data]',root);box.replaceChildren();
  if(current){
   const hero=node('header',undefined,'weather-hero glass');
   hero.append(node('h3',[city.name,city.country].filter(Boolean).join(', ')),
    node('div',`${icon} ${degrees(current.temp)}`,'weather-temperature'),
    node('p',`${label} · Sensación ${degrees(current.feels)}`),
    node('p',`Máx. ${degrees(data.days?.[0]?.max)} · Mín. ${degrees(data.days?.[0]?.min)}`));
   box.append(hero);
  }
  if(!current||!ready){
   const retry=node('button','Reintentar','btn');retry.onclick=()=>refresh(true);if(error)box.append(retry);
   return;
  }
  const time=formatDate(city.zone,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const day=formatDate(city.zone,{weekday:'long'});
  const hourly=node('div',undefined,'weather-hours');
  for(const item of data.hours){
   const tile=node('div',undefined,'glass');
   tile.append(node('time',time.format(new Date(item.time))),node('span',condition(item.code)[0]),node('b',degrees(item.temp)));hourly.append(tile);
  }
  box.append(node('h3','Pronóstico por hora'),hourly,node('h3','Próximos siete días'));
  const daily=node('div',undefined,'weather-days');
  for(const item of data.days){
   const row=node('div',undefined,'glass');
   row.append(node('span',day.format(new Date(item.time))),node('span',condition(item.code)[0]),node('span',`${degrees(item.min)} / ${degrees(item.max)}`));daily.append(row);
  }
  box.append(daily);
  const info=node('dl',undefined,'weather-grid');
  for(const [title,value] of [
   ['Humedad',measurement(current.humidity,'%')],['Viento',measurement(current.wind*3.6,' km/h')],
   ['Probabilidad de precipitaciones',measurement(current.chance,'%')],['Índice UV',measurement(current.uv,'')],
   ['Amanecer',data.sun?.sunrise?.time?time.format(new Date(data.sun.sunrise.time)):'No disponible'],
   ['Atardecer',data.sun?.sunset?.time?time.format(new Date(data.sun.sunset.time)):'No disponible'],
  ]){
   const card=node('div',undefined,'glass');card.append(node('dt',title),node('dd',value));info.append(card);
  }
  box.append(info,node('p',`Datos actualizados: ${formatDate(city.zone,{dateStyle:'short',timeStyle:'short'}).format(new Date(data.updated))}`,'mu'));
 }
 function refresh(force=false){
  const place=city, cacheId=id(city), existing=cached.get(cacheId);
  if(pending.has(cacheId)||(!force&&complete(existing)&&Date.now()<existing.expires))return;
  error=false;paint();
  const query=coords(place);
  const now=new Date();
  const offset=new Intl.DateTimeFormat('en',{timeZone:place.zone,timeZoneName:'longOffset'})
   .formatToParts(now).find(part=>part.type==='timeZoneName').value.slice(3)||'+00:00';
  const solar=coords(place);solar.set('date',isoDay(now,calendar(place.zone)));solar.set('offset',offset);
  const request=Promise.all([json(forecastApi,query),json(sunApi,solar).catch(()=>null)])
   .then(([{body,expires},solarResult])=>{
    const now=Date.now(), series=body.properties?.timeseries;
    if(!Array.isArray(series)||!series.length)throw new Error('forecast');
    const index=series.findIndex(point=>Date.parse(point.time)>now);
    const times=series.slice(index<0?0:Math.max(0,index-1));
    const current=times[0], values=current.data.instant.details;
    const sun=solarResult?.body?.properties;
    const code=pointCode(current);
    const data={
     current:{temp:values.air_temperature,feels:apparent(values.air_temperature,values.relative_humidity,values.wind_speed),
      code,humidity:values.relative_humidity,wind:values.wind_speed,chance:chance(current),uv:values.ultraviolet_index_clear_sky},
     hours:times.slice(0,12).map(point=>({time:point.time,temp:point.data.instant.details.air_temperature,code:pointCode(point)})),
     days:forecastDays(times,place.zone),sun,
     updated:Date.parse(body.properties.meta?.updated_at)||now,
     expires:Math.max(now+interval,expires||0),
    };
    cached.delete(cacheId);cached.set(cacheId,data);
    save(key+'.data',Object.fromEntries([...cached].slice(-8)));
   }).catch(()=>{if(cacheId===id(city))error=true}).finally(()=>{
    pending.delete(cacheId);
    if(cacheId===id(city))paint();
   });
  pending.set(cacheId,request);
 }
 async function search(query){
  if(!root||searchBusy)return;
  const message=element('[data-weather-search-status]',root),results=element('[data-weather-results]',root);
  const lookup=query.trim().toLowerCase();
  if(lookup.length<2){message.textContent='Escribe al menos dos letras.';return}
  const version=++searchVersion;searchBusy=true;results.replaceChildren();message.textContent='Buscando ciudades…';
  try{
   let places=searchCache.get(lookup);
   if(!places){
    const wait=Math.max(0,1100-(Date.now()-lastSearch));
    if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
    if(version!==searchVersion)return;
    lastSearch=Date.now();
    const [{body}, {default: locateZone}]=await Promise.all([
     json(placeApi,new URLSearchParams({q:lookup,format:'jsonv2',featureType:'city',limit:'8',addressdetails:'1','accept-language':'es'})),
     import('./vendor/tz-lookup.js'),
    ]);
    places=body.map(item=>({name:item.name||item.display_name.split(',')[0],
     country:item.address?.country||'',lat:Number(item.lat),lon:Number(item.lon),
     zone:locateZone(Number(item.lat),Number(item.lon))}));
    searchCache.set(lookup,places);save(key+'.places',Object.fromEntries([...searchCache].slice(-20)));
   }
   if(version!==searchVersion||!root)return;
   results.replaceChildren(...places.map(place=>button([place.name,place.country].filter(Boolean).join(', '),()=>choose(place))));
   message.textContent=places.length?'Selecciona una ciudad.':'No se encontraron ciudades.';
  }catch{if(version===searchVersion&&root)message.textContent='El buscador de ciudades no está disponible.'}
  finally{if(version===searchVersion)searchBusy=false}
 }
 function locate(){
  if(!root)return;
  const message=element('[data-weather-search-status]',root), version=++searchVersion;
  searchBusy=false;
  const fallback=()=>{if(version!==searchVersion)return;choose(startCity);if(root)element('[data-weather-search-status]',root).textContent='Ubicación no disponible. Se muestra Santiago de Chile.'};
  if(!navigator.geolocation){fallback();return}
  message.textContent='Solicitando permiso de ubicación…';
  navigator.geolocation.getCurrentPosition(async position=>{
   if(version!==searchVersion)return;
   try{
    const {default: locateZone}=await import('./vendor/tz-lookup.js');
    if(version!==searchVersion)return;
    // Round to an area rather than retaining precise device coordinates.
    const lat=+position.coords.latitude.toFixed(2),lon=+position.coords.longitude.toFixed(2);
    const zone=locateZone(lat,lon);
    const region=new Intl.DisplayNames(['es'],{type:'region'});
    const {body}=await json('https://nominatim.openstreetmap.org/reverse',new URLSearchParams({
     lat,lon,format:'jsonv2',zoom:'10','accept-language':'es',
    })).catch(()=>({body:{}}));
    if(version!==searchVersion)return;
    const address=body.address||{};
    choose({name:address.city||address.town||address.village||address.municipality||'Mi ubicación',
     country:address.country||(address.country_code?region.of(address.country_code.toUpperCase()):''),lat,lon,zone});
   }catch{fallback()}
  },fallback,{enableHighAccuracy:false,timeout:9000,maximumAge:600000});
 }
 paint();
 return {
  preload:refresh,
  watch(next,enabled){
   if(next!==root){
    searchVersion++;searchBusy=false;root=next;
    if(root){
     element('[data-weather-search]',root).onsubmit=event=>{event.preventDefault();search(new FormData(event.target).get('city'))};
     element('[data-weather-location]',root).onclick=locate;
     element('[data-weather-favorite]',root).onclick=()=>{
      favorites=favorites.some(place=>id(place)===id(city))?favorites.filter(place=>id(place)!==id(city)):[...favorites,city];
      persist();paint();
     };
     paint();
    }
   }
   if(active===enabled)return;
   active=enabled;clearInterval(timer);
   if(active){refresh();timer=setInterval(refresh,interval)}
  },
 };
}
