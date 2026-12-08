const fmt = seconds => [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
const codes = ['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','=','+','AC'];

export const additions = {
 calculadora: ['Calculadora','<path d="M5 3h14v18H5zM8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2"/>',()=>`<h2>Calculadora</h2><output class="calc-screen">0</output><div class="calc-keys">${codes.map(key=>`<button class="glass" data-key="${key}">${key}</button>`).join('')}</div>`],
 mensajes: ['Mensajes','<path d="M3 5h18v12H9l-5 4v-4H3z"/>',()=>'<h2>Mensajes</h2><p>Los canales de contacto profesional aún no están habilitados.</p><button class="btn pri" data-open="contacto">Ver Contacto</button><button class="btn" data-copy="">Copiar enlace</button>'],
 reloj: ['Reloj','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',()=>'<h2>Reloj</h2><h3>Cronómetro</h3><output data-clock="stopwatch">00:00:00</output><div><button class="btn" data-time="start">Iniciar o pausar</button><button class="btn" data-time="reset">Reiniciar</button></div><h3>Temporizador</h3><label>Minutos <input data-minutes type="number" min="1" max="180" value="5"></label><output data-clock="timer">00:00:00</output><div><button class="btn" data-time="timer">Iniciar</button><button class="btn" data-time="cancel">Cancelar</button></div>'],
 store: ['BCM Store','<path d="M4 8h16l1 12H3zM8 8V6a4 4 0 0 1 8 0v2"/>',()=>'<h2>BCM Store</h2><article class="store"><img src="./images/myr-portada.webp" alt="Portada de M&amp;R Consultores" width="1120" height="526" loading="lazy"><p class="mu">Página web corporativa</p><h3>M&amp;R Consultores</h3><p>Asesoría contable, tributaria y laboral. Presentación de servicios, navegación y acceso al sitio oficial.</p><button class="btn pri" data-open="mr">Abrir aplicación</button><a class="btn" href="https://myrconsultores.cl/" target="_blank" rel="noopener noreferrer">Sitio oficial ↗</a></article>'],
 sistema: ['Sistema','<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',()=>'<h2>Información del sistema</h2><p>BCM OS V1.1 · Portafolio de Benjamín Corrales Mira.</p><p class="mu">Aplicación web de escritorio y móvil. Las preferencias se guardan en este navegador cuando está disponible el almacenamiento local.</p><button class="btn" data-lock>Bloquear</button>'],
};

export function wireCalculator(root) {
 const display=root.querySelector('.calc-screen');
 let text='0', left=null, operator=null, fresh=true;
 root.querySelector('.calc-keys').addEventListener('click',event=>{
  const key=event.target.closest('[data-key]')?.dataset.key;
  if(!key)return;
  if(key==='AC'){text='0';left=null;operator=null;fresh=true}
  else if(/^[0-9.]$/.test(key)){
   if(fresh){text=key==='.'?'0.':key;fresh=false}
   else if(text.length<14&&(key!=='.'||!text.includes('.')))text=text==='0'&&key!=='.'?key:text+key;
  }else{
   const right=Number(text);
   if(operator&&!fresh){
    const result=operator==='+'?left+right:operator==='−'?left-right:operator==='×'?left*right:left/right;
    text=Number.isFinite(result)?String(Number(result.toPrecision(12))):'Error';
   }
   left=Number(text);operator=key==='='?null:key;fresh=true;
  }
  display.textContent=text;
 });
}

export function createClock(say) {
 let start=0, elapsed=0, deadline=0, timer, interval;
 function paint(root){
  if(!root)return;
  root.querySelector('[data-clock=stopwatch]').textContent=fmt(Math.floor((elapsed+(start?Date.now()-start:0))/1000));
  root.querySelector('[data-clock=timer]').textContent=fmt(Math.max(0,Math.ceil((deadline-Date.now())/1000)));
 }
 return {
  watch(root){clearInterval(interval);if(root){paint(root);interval=setInterval(()=>paint(root),250)}},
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
