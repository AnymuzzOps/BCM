const games = {
 snake:{name:'Snake',tag:'Desliza o usa las flechas. Recoge manzanas sin tocar las paredes ni tu cola.'},
 pong:{name:'Pong',tag:'Arrastra la pala o usa ↑ y ↓. El primero en llegar a siete gana.'},
 breakout:{name:'Breakout',tag:'Mueve la plataforma con el dedo, el ratón o ← y →. Rompe todos los bloques.'},
};
const width=360,height=240;
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const key='bcm.arcade.records';
function readRecord(id) {
 try {return Math.max(0,Number(JSON.parse(localStorage.getItem(key))?.[id])||0)} catch {return 0}
}
function saveRecord(id,score) {
 if(score<=readRecord(id))return;
 try {localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)),[id]:score}))} catch {}
}

export function arcadeView(id) {
 if(!Object.hasOwn(games,id))return `<h2>Juegos</h2><div class="arcade-catalog">${Object.entries(games).map(([slug,game])=>`
  <button class="arcade-card glass" data-view="${slug}"><span class="arcade-cover ${slug}" aria-hidden="true"><i></i><i></i><i></i></span>
  <b>${game.name}</b><small>Récord personal · ${readRecord(slug)}</small></button>`).join('')}</div>`;
 const game=games[id];
 return `<section class="arcade-play" data-game="${id}">
  <h2>${game.name}</h2><p class="mu arcade-help" id="arcade-help">${game.tag}</p>
  <canvas width="${width}" height="${height}" tabindex="0" aria-label="Tablero de ${game.name}" aria-describedby="arcade-help"></canvas>
  <div class="arcade-results"><output data-game-score></output><p data-game-status role="status"></p></div>
  <div class="arcade-controls"><button class="btn pri" data-game-action="toggle">Jugar</button><button class="btn" data-game-action="reset">Reiniciar</button><button class="btn" data-back>Volver al catálogo</button></div>
 </section>`;
}

function snake(onScore,finish) {
 const cell=12,cols=width/cell,rows=height/cell;
 const body=[[9,10],[8,10],[7,10]];
 let facing=[1,0],turn=facing,elapsed=0,apple=pickApple(),score=0;
 function pickApple(){
  const free=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)
   if(!body.some(([a,b])=>a===x&&b===y))free.push([x,y]);
  return free[Math.floor(Math.random()*free.length)];
 }
 return {
  steer([x,y]){if((x||y)&&x*facing[0]+y*facing[1]===0)turn=[x,y]},
  move(dt){
   elapsed+=dt;
   const delay=Math.max(.056,.145-score*.004);
   if(elapsed<delay)return;
   elapsed-=delay;facing=turn;
   const x=body[0][0]+facing[0],y=body[0][1]+facing[1];
   const grows=x===apple[0]&&y===apple[1];
   if(x<0||y<0||x>=cols||y>=rows||body.some(([a,b],i)=>a===x&&b===y&&(grows||i<body.length-1)))return finish('Fin de la partida');
   body.unshift([x,y]);
   if(!grows){body.pop();return}
   onScore(++score);apple=pickApple();
   if(!apple)finish('¡Tablero completado!');
  },
  draw(ctx){
   ctx.fillStyle='#19332c';
   for(let x=0;x<width;x+=cell)for(let y=0;y<height;y+=cell)ctx.fillRect(x,y,1,1);
   if(apple){ctx.fillStyle='#ff667f';ctx.fillRect(apple[0]*cell+2,apple[1]*cell+2,8,8);ctx.fillStyle='#c3f59a';ctx.fillRect(apple[0]*cell+7,apple[1]*cell,3,3)}
   body.forEach(([x,y],i)=>{ctx.fillStyle=i?'#55ba7a':'#b8ffc6';ctx.fillRect(x*cell+1,y*cell+1,10,10)});
  },
 };
}

function pong(onScore,finish) {
 const paddle=48,r=5;
 let y1=height/2,y2=y1,player=0,cpu=0,ball,serve=.55;
 function reset(direction){ball={x:width/2,y:height/2,vx:direction*(146+(player+cpu)*12),vy:Math.random()*80-40};serve=.55}
 reset(1);
 return {
  point(x,y){y1=clamp(y,paddle/2,height-paddle/2)},
  move(dt,keys){
   y1=clamp(y1+((keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0))*230*dt,paddle/2,height-paddle/2);
   const speed=110+(player+cpu)*11;
   y2=clamp(y2+clamp(ball.y-y2,-speed*dt,speed*dt),paddle/2,height-paddle/2);
   if(serve>0){serve-=dt;return}
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.y<=r||ball.y>=height-r){ball.y=clamp(ball.y,r,height-r);ball.vy*=-1}
   const collision=ball.vx<0&&ball.x>=10&&ball.x-r<=18 ? [18,y1,1] : ball.vx>0&&ball.x<=350&&ball.x+r>=342 ? [342,y2,-1] : null;
   if(collision&&Math.abs(ball.y-collision[1])<=paddle/2+r){
    ball.x=collision[0]+collision[2]*r;
    ball.vx=collision[2]*Math.min(430,Math.abs(ball.vx)*1.065);
    ball.vy=(ball.y-collision[1])*6;
   }
   if(ball.x<-r){cpu++;reset(1)}
   else if(ball.x>width+r){onScore(++player);reset(-1)}
   if(player>=7||cpu>=7)finish(player>=7?'¡Ganaste la partida!':'Ganó el computador');
  },
  draw(ctx){
   ctx.fillStyle='#26444d';
   for(let i=0;i<height;i+=14)ctx.fillRect(width/2-1,i,2,7);
   ctx.fillStyle='#7ee5ff';ctx.fillRect(10,y1-paddle/2,8,paddle);
   ctx.fillStyle='#e3f4ff';ctx.fillRect(342,y2-paddle/2,8,paddle);ctx.fillRect(ball.x-r,ball.y-r,r*2,r*2);
  },
  detail:()=>`Tú ${player} · Computador ${cpu}`,
 };
}

function breakout(onScore,finish) {
 const radius=4,paddle=58,paddleY=218,rowColors=['#ff7b90','#ffab68','#f3db83','#8be0b0','#90bcf6'];
 let x=width/2, score=0, lives=3, level=1, ball, bricks, serve;
 function stage(){
  bricks=Array.from({length:40},(_,i)=>({x:25+(i%8)*39,y:29+Math.floor(i/8)*14,color:rowColors[Math.floor(i/8)]}));
  resetBall();
 }
 function resetBall(){ball={x,y:paddleY-9,vx:90+level*11,vy:-130-level*13};serve=.65}
 stage();
 return {
  point(px){x=clamp(px,paddle/2,width-paddle/2)},
  move(dt,keys){
   x=clamp(x+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*265*dt,paddle/2,width-paddle/2);
   if(serve>0){serve-=dt;ball.x=x;return}
   const previousX=ball.x, previousY=ball.y;
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.x<=radius||ball.x>=width-radius){ball.x=clamp(ball.x,radius,width-radius);ball.vx*=-1}
   if(ball.y<=radius){ball.y=radius;ball.vy=Math.abs(ball.vy)}
   if(ball.vy>0&&previousY+radius<=paddleY&&ball.y+radius>=paddleY&&Math.abs(ball.x-x)<paddle/2+radius){
    ball.y=paddleY-radius;ball.vx=(ball.x-x)*5.6;ball.vy=-Math.min(326,Math.abs(ball.vy)*1.05);
   }
   const index=bricks.findIndex(b=>ball.x+radius>=b.x&&ball.x-radius<=b.x+34&&ball.y+radius>=b.y&&ball.y-radius<=b.y+10);
   if(index>=0){
    const brick=bricks[index];
    if(previousX+radius<brick.x||previousX-radius>brick.x+34)ball.vx*=-1;
    else ball.vy*=-1;
    bricks.splice(index,1);score+=10;onScore(score);
    if(!bricks.length){level++;stage()}
   }
   if(ball.y>height+radius){
    if(--lives===0)finish('Fin de la partida');
    else resetBall();
   }
  },
  draw(ctx){
   for(const {x,y,color} of bricks){ctx.fillStyle=color;ctx.fillRect(x,y,34,10)}
   ctx.fillStyle='#f3eedc';ctx.fillRect(x-paddle/2,paddleY,paddle,6);
   ctx.beginPath();ctx.arc(ball.x,ball.y,radius,0,Math.PI*2);ctx.fill();
  },
  detail:()=>`Puntos ${score} · Vidas ${lives} · Nivel ${level}`,
 };
}

const engines={snake,pong,breakout};
export function createArcade() {
 let board, pause=()=>{}, dispose=()=>{};
 return {
  watch(root){
   if(!root){pause();return}
   const next=root.querySelector('canvas');
   if(next===board)return;
   dispose();board=next;
   if(!next)return;
   const section=next.closest('[data-game]'),id=section.dataset.game, ctx=next.getContext('2d');
   if(!ctx)return;
   const scoreLabel=root.querySelector('[data-game-score]'),status=root.querySelector('[data-game-status]');
   const toggle=root.querySelector('[data-game-action="toggle"]');
   const handlers=new AbortController(),{signal}=handlers;
   const keys=new Set();
   let game, score, best=readRecord(id), frame=0, previous=0, debt=0, running=false, ended=false, pointer;
   const step=1/120;
   function paint(){
    ctx.fillStyle='#080b11';ctx.fillRect(0,0,width,height);game.draw(ctx);
    const message=`${game.detail?.()||'Puntos '+score} · Récord ${best}`;
    if(scoreLabel.textContent!==message)scoreLabel.textContent=message;
   }
   function record(value){score=value;if(score>best){best=score;saveRecord(id,best)}}
   function stop(message){
    if(!running)return;
    running=false;cancelAnimationFrame(frame);keys.clear();pointer=null;
    toggle.textContent=ended?'Jugar de nuevo':'Continuar';status.textContent=message;
   }
   function reset(){
    stop('En pausa');score=0;ended=false;keys.clear();pointer=null;
    game=engines[id](record,message=>{ended=true;stop(message)});
    toggle.textContent='Jugar';status.textContent='Listo para jugar';paint();
   }
   function tick(now){
    debt+=Math.min(.05,(now-previous)/1000);previous=now;
    while(debt>=step&&running){game.move(step,keys);debt-=step}
    paint();
    if(running)frame=requestAnimationFrame(tick);
   }
   function start(){
    if(ended)reset();
    running=true;previous=performance.now();debt=0;
    toggle.textContent='Pausar';status.textContent='En juego';next.focus({preventScroll:true});
    frame=requestAnimationFrame(tick);
   }
   pause=()=>stop('En pausa');dispose=()=>{pause();handlers.abort()};
   toggle.addEventListener('click',()=>running?pause():start(),{signal});
   root.querySelector('[data-game-action="reset"]').addEventListener('click',reset,{signal});
   next.addEventListener('keydown',event=>{
    if(event.key===' '){event.preventDefault();if(!event.repeat)running?pause():start();return}
    if(!Object.hasOwn(arrows,event.key))return;
    event.preventDefault();
    if(running){keys.add(event.key);game.steer?.(arrows[event.key]);}
   },{signal});
   next.addEventListener('keyup',event=>keys.delete(event.key),{signal});
   next.addEventListener('blur',()=>keys.clear(),{signal});
   window.addEventListener('blur',pause,{signal});
   function aim(event){
    const rect=next.getBoundingClientRect();
    game.point?.((event.clientX-rect.left)*width/rect.width,(event.clientY-rect.top)*height/rect.height);
    if(pointer&&game.steer){
     const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
     if(Math.hypot(dx,dy)<13)return;
     game.steer(Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]);
     pointer.x=event.clientX;pointer.y=event.clientY;
    }
   }
   next.addEventListener('pointerdown',event=>{
    if(!running||!event.isPrimary||event.button!==0)return;
    event.preventDefault();
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};next.setPointerCapture(event.pointerId);aim(event);
   },{signal});
   next.addEventListener('pointermove',event=>{
    if(running&&(pointer?.id===event.pointerId||event.pointerType==='mouse'&&game.point))aim(event);
   },{signal});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])next.addEventListener(type,event=>{
    if(pointer?.id===event.pointerId)pointer=null;
    if(next.hasPointerCapture(event.pointerId))next.releasePointerCapture(event.pointerId);
   },{signal});
   reset();
  },
 };
}
