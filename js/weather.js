const startCity={name:'Santiago',lat:-33.4489,lon:-70.6693,zone:'America/Santiago'};
const key='bcm.weather';
const refreshInterval=30*60*1000;
const forecastApi='https://api.met.no/weatherapi/locationforecast/2.0/complete';
const coordinate=value=>value.toFixed(4);
const degrees=value=>Number.isFinite(value)?Math.round(value)+'°':'—';

function read(name,fallback){
 try{return JSON.parse(localStorage.getItem(name))??fallback}catch{return fallback}
}
function condition(code){
 if(!code)return ['—','Sin datos','cloud'];
 const c=code.toLowerCase();
 if(c.includes('thunder'))return ['⛈','Tormenta','storm'];
 if(c.includes('snow')||c.includes('sleet'))return ['❄','Nieve o aguanieve','snow'];
 if(c.includes('rain'))return ['☂','Lluvia','rain'];
 if(c.endsWith('_night'))return ['☾',c.includes('cloud')?'Nubes durante la noche':'Noche despejada','night'];
 if(c.includes('fog'))return ['≋','Niebla','cloud'];
 if(c.includes('partly'))return ['⛅','Parcialmente nublado','cloud'];
 if(c.includes('cloud'))return ['☁','Nublado','cloud'];
 return ['☀','Despejado','sun'];
}

export function createWeather(widget){
 const saved=read(key,{}).city;
 const valid=saved&&Number.isFinite(saved.lat)&&Number.isFinite(saved.lon)&&typeof saved.name==='string'&&typeof saved.zone==='string';
 let city=valid?saved:startCity, date;
 try{date=new Intl.DateTimeFormat('en-CA',{timeZone:city.zone,dateStyle:'short'})}
 catch{city=startCity;date=new Intl.DateTimeFormat('en-CA',{timeZone:city.zone,dateStyle:'short'})}
 const query=new URLSearchParams({lat:coordinate(city.lat),lon:coordinate(city.lon)});
 const cacheKey=key+'.data', cache=read(cacheKey,{});
 const id=[query.get('lat'),query.get('lon')].join(',');
 let weather=cache[id], pending=false, active=false, timer, error=false;
 const cityLabel=widget.querySelector('[data-weather-city]');
 const temperature=widget.querySelector('[data-weather-brief]');
 const description=widget.querySelector('[data-weather-widget-label]');
 const limits=widget.querySelector('[data-weather-range]');

 function paint(){
  const current=weather?.current;
  const range=weather?.days?.[0];
  const [icon,label,theme]=condition(current?.code);
  widget.dataset.weatherTheme=theme;
  cityLabel.textContent=city.name;
  temperature.textContent=current?`${icon} ${degrees(current.temp)}`:'—';
  description.textContent=current?label:(error?'Sin conexión':'Pronóstico');
  limits.textContent=range?`Máx. ${degrees(range.max)} · Mín. ${degrees(range.min)}`:'';
 }

 async function refresh(){
  if(pending||Date.now()<weather?.expires)return;
  pending=true;
  try{
   const response=await fetch(`${forecastApi}?${query}`,{referrerPolicy:'origin',signal:AbortSignal.timeout(13000)});
   if(!response.ok)throw new Error('forecast');
   const data=await response.json(), series=data.properties?.timeseries;
   const now=Date.now();
   if(!Array.isArray(series)||!series.length)throw new Error('forecast');
   const future=series.findIndex(point=>Date.parse(point.time)>now);
   const point=series[future>0 ? future-1 : 0];
   const current={
    temp:point.data.instant.details.air_temperature,
    code:point.data.next_1_hours?.summary.symbol_code||point.data.next_6_hours?.summary.symbol_code||point.data.next_12_hours?.summary.symbol_code,
   };
   const today=date.format(now);
   const values=series.filter(entry=>date.format(new Date(entry.time))===today).flatMap(entry=>[
    entry.data.instant.details.air_temperature,
    entry.data.next_6_hours?.details.air_temperature_min,
    entry.data.next_6_hours?.details.air_temperature_max,
   ]).filter(Number.isFinite);
   weather={current, days:values.length?[{min:Math.min(...values),max:Math.max(...values)}]:[],
    expires:Math.max(now+refreshInterval,Date.parse(response.headers.get('Expires'))||0)};
   cache[id]=weather;
   try{localStorage.setItem(cacheKey,JSON.stringify(cache))}catch{}
   error=false;
  }catch{error=true}
  finally{pending=false;paint()}
 }

 paint();
 return {watch(enabled){
  if(active===enabled)return;
  active=enabled;clearInterval(timer);
  if(enabled){refresh();timer=setInterval(refresh,refreshInterval)}
 }};
}
