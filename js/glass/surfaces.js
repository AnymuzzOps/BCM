import { createRenderer } from './renderer.js';

const surfaces={
 dock:{depth:24,bend:30,blur:.42,saturation:1.08,specular:1,tint:.075,opacity:.43,color:'#1e3045'},
 widget:{depth:20,bend:23,blur:.48,saturation:1.06,specular:.90,tint:.11,opacity:.39,color:'#25394a'},
 control:{depth:29,bend:32,blur:.67,saturation:1.07,specular:1,tint:.19,opacity:.32,color:'#182638'},
 panel:{depth:26,bend:26,blur:.74,saturation:1.04,specular:.87,tint:.22,opacity:.29,color:'#1b293c'},
 service:{depth:19,bend:22,blur:.58,saturation:1.06,specular:.82,tint:.35,opacity:.47,color:'#213044'},
};
const homes=[['.dock',surfaces.dock],['.home .w',surfaces.widget]];
const serviceSelector='.services-card,.services-feature';
const lensSelector='.dock,.home .w,.pan,.services-card,.services-feature,.desktop-menu,.launcher';
const neutralStops=[[0,'#0009'],[.30,'#0006'],[.57,'transparent'],[.78,'#0002'],[1,'#000a']];
const pearlStops=[[0,'#000c'],[.27,'#000b'],[.56,'#0009'],[.74,'#0004'],[.83,'#0005'],[1,'#000c']];
const pearlLandscapeStops=[[0,'#000b'],[.58,'#0009'],[1,'#000b']];

function rgb(value){
 return [1,3,5].map(index=>parseInt(value.slice(index,index+2),16)/255);
}
function relative(box,root){
 return [box.left-root.left,box.top-root.top,box.width,box.height];
}
function animating(element){
 return element.getAnimations().some(animation=>animation.playState==='running');
}
function intersects(a,b){
 return a.bottom>b.top&&a.top<b.bottom&&a.right>b.left&&a.left<b.right;
}
function pack(tiles,edge,density){
 for(let scale=density;scale>=.24;scale*=.75){
  let x=0,y=0,row=0;
  for(const item of tiles){
   item.width=Math.ceil(item.box[2]*scale);
   item.height=Math.ceil(item.box[3]*scale);
   if(x+item.width>edge){x=0;y+=row;row=0}
   if(item.width>edge||y+item.height>edge){row=-1;break}
   item.x=x;item.y=y;x+=item.width;row=Math.max(row,item.height);
  }
  if(row>=0)return true;
 }
 return false;
}

export function installGlass(screen){
 const atlas=document.createElement('canvas');
 const picture=document.createElement('canvas');
 const painter=picture.getContext('2d',{alpha:false});
 if(!painter)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const transparency=matchMedia('(prefers-reduced-transparency: reduce)');
 const coarse=matchMedia('(pointer:coarse)');
 const wallpaper=screen.querySelector('.wp');
 const home=screen.querySelector('.home');
 const app=screen.querySelector('#a-servicios');
 const panels=[[screen.querySelector('#np'),surfaces.panel],[screen.querySelector('#cc'),surfaces.control]];
 const scroll=app.querySelector('.sc');
 const menu=screen.querySelector('.desktop-menu'),launcher=screen.querySelector('.launcher');
 const desktop=()=>document.documentElement.dataset.os==='desktop';
 const homeTargets=()=>homes.flatMap(([selector,material])=> [...screen.querySelectorAll(selector)].map(element=>[element,material,'home']));
 const serviceTargets=()=>[...scroll.querySelectorAll(serviceSelector)].map(element=>[element,surfaces.service,'service']);
 const displays=new Map();
 let background;
 let renderer, unavailable=false, lost=false, frame=0, idleTimer, scrolling=false;
 let textureKey='',light,press;
 let fingerprints=new WeakMap();

 function clear(){
  for(const [element,canvas] of displays){element.classList.remove('optical-glass');canvas.remove()}
  displays.clear();fingerprints=new WeakMap();
 }
 function schedule(){
  if(!frame&&!document.hidden&&!unavailable&&!lost)frame=requestAnimationFrame(draw);
 }
 function scene(root,kind){
  const css=getComputedStyle(wallpaper);
  const property=getComputedStyle(screen).getPropertyValue('--wallpaper-image');
  const source=property.match(/url\(["']?(.*?)["']?\)/)?.[1];
  if(!source)return false;
  const url=new URL(source, new URL('../../css/styles.css',import.meta.url)).href;
  const position=css.backgroundPositionY.split(',')[1]?.trim()||'50%';
  const pearl=screen.dataset.wp==='4';
  const key=[url,position,root.width,root.height,kind,pearl].join('|');
  if(key===textureKey)return true;
  if(background?.url!==url){
   const image=new Image(), item={url,image,ready:false};
   background=item;
   image.src=url;
   image.decode().then(()=>{if(background===item){item.ready=true;schedule()}},()=>{});
  }
  if(!background.ready)return false;
  const {image}=background;
  const scale=Math.min(1,640/root.height,640/root.width);
  picture.width=Math.max(1,Math.round(root.width*scale));
  picture.height=Math.max(1,Math.round(root.height*scale));
  const w=picture.width,h=picture.height;
  const cover=Math.max(w/image.naturalWidth,h/image.naturalHeight);
  const iw=image.naturalWidth*cover,ih=image.naturalHeight*cover;
  const offset=Number.parseFloat(position)/100;
  painter.drawImage(image,(w-iw)/2,(h-ih)*(Number.isFinite(offset)?offset:.5),iw,ih);
  const wash=painter.createLinearGradient(0,0,0,h);
  const stops=pearl?(position==='72%'?pearlLandscapeStops:pearlStops):neutralStops;
  for(const [at,color] of stops)wash.addColorStop(at,color);
  painter.fillStyle=wash;painter.fillRect(0,0,w,h);
  if(kind==='service'){painter.fillStyle='#0b102a78';painter.fillRect(0,0,w,h)}
  if(kind==='panel'){painter.fillStyle='#08101c24';painter.fillRect(0,0,w,h)}
  renderer.backdrop(picture);textureKey=key;
  return true;
 }
 function targets(){
  const classes=screen.classList;
  if(classes.contains('lk')||classes.contains('lock-motion'))return [];
  const visiblePanels=(classes.contains('panel-motion')?panels:
   classes.contains('p-np')?[panels[0]]:classes.contains('p-cc')?[panels[1]]:[])
   .map(([element,material])=>[element,material,'panel']);
  if(desktop()){
   const windows=[...screen.querySelectorAll('.app.open')].map(element=>[element,surfaces.panel,'home']);
   return [...homeTargets(),[menu,surfaces.dock,'home'],...windows,...visiblePanels,
    ...(classes.contains('sr-on')?[[launcher,surfaces.control,'panel']]:[]),
    ...(app.classList.contains('open')&&!scrolling?serviceTargets():[])];
  }
  if(visiblePanels.length)return visiblePanels;
  if(classes.contains('sw-on')||classes.contains('sr-on'))return [];
  if(classes.contains('inapp'))return app.classList.contains('open')&&!scrolling?serviceTargets():[];
  return homeTargets();
 }
 function draw(){
  frame=0;
  if(document.hidden||document.body.classList.contains('lite')||motion.matches||transparency.matches||
     document.documentElement.classList.contains('booting')){clear();return}
  for(const [element,canvas] of displays)if(!screen.contains(element)){
   canvas.remove();element.classList.remove('optical-glass');displays.delete(element);
  }
  const root=screen.getBoundingClientRect();
  const section=scroll.getBoundingClientRect();
  const wide=desktop();
  const density=wide ? .6 : coarse.matches ? .72 : 1;
  const backdrop=wide?[root.width,root.height,screen.dataset.wp,getComputedStyle(wallpaper).backgroundPositionY]:[];
  const tiles=[];
  for(const [element,material,kind] of targets()){
   if(wide&&element.closest('.app[data-moving]')&&displays.has(element))continue;
   const parent=material===surfaces.service?app:material===surfaces.widget?home:element;
   const moving=animating(parent)||(parent!==element&&animating(element));
   if(moving&&displays.has(element))continue;
   const position=element.getBoundingClientRect();
   if(!position.width||!position.height)continue;
   let box=relative(position,root);
   if(element.matches('.pan')){
    // The panel carries its open-position texture throughout the slide.
    box=[element.offsetLeft,element.offsetTop,position.width,position.height];
   }else if(material===surfaces.service||material===surfaces.widget){
    if(material===surfaces.service&&!intersects(position,section))continue;
    // The surface bitmap is local to its parent, which CSS animates as a unit.
    const bounds=parent.getBoundingClientRect();
    const sx=parent.offsetWidth/bounds.width,sy=parent.offsetHeight/bounds.height;
    if(!Number.isFinite(sx)||!Number.isFinite(sy))continue;
    const left=desktop()?(parent===home?bounds.left-root.left:parent.offsetLeft):0;
    const top=desktop()?(parent===home?bounds.top-root.top:parent.offsetTop):0;
    box=[left+(position.left-bounds.left)*sx,top+(position.top-bounds.top)*sy,position.width*sx,position.height*sy];
   }else if(moving){
    // Dock and search animate individually rather than inside the home layer.
    box=[element.offsetLeft,element.offsetTop,element.offsetWidth,element.offsetHeight];
   }
   if(!element.matches('.pan')&&
      (box[0]+box[2]<=0||box[0]>=root.width||box[1]+box[3]<=0||box[1]>=root.height))continue;
   const style=getComputedStyle(element);
   const tint=(style.getPropertyValue('--service-dark')||style.getPropertyValue('--weather-tint')).trim();
   const tile={element,material,kind,box,pressed:press===element,
    radii:['TopLeft','TopRight','BottomRight','BottomLeft'].map(side=>parseFloat(style['border'+side+'Radius'])||0),
    tint:rgb(/^#[0-9a-f]{6}$/i.test(tint)?tint:material.color)};
   // Desktop updates only regions whose geometry, backdrop or own light changed.
   const cursor=light&&(!wide||light.target===element)?{x:light.x-root.left,y:light.y-root.top}:null;
   tile.light=cursor;
   if(wide){
    tile.signature=[...backdrop,kind,...box.map(value=>Math.round(value*2)/2),...tile.radii,...tile.tint,
     tile.pressed,cursor?.x,cursor?.y].join('|');
    if(displays.has(element)&&fingerprints.get(element)===tile.signature)continue;
   }else fingerprints.delete(element);
   tiles.push(tile);
  }
  if(!tiles.length)return
  try{
   if(!renderer)renderer=createRenderer(atlas);
   if(!renderer){unavailable=true;clear();return}
   const groups=new Map();
   for(const tile of tiles){
    if(!groups.has(tile.kind))groups.set(tile.kind,[]);
    groups.get(tile.kind).push(tile);
   }
   for(const [kind,batch] of groups){
    if(!scene(root,kind)||!pack(batch,renderer.edge,density))continue;
    renderer.draw(batch,root,{x:root.width*.24,y:0});
    // Keep existing tiles mounted until their replacements are ready. During a
    // transition CSS composites the last good bitmap with its owning surface.
    for(const {element,x,y,width,height,signature} of batch){
     let canvas=displays.get(element);
     const replace=!canvas||canvas.width!==width||canvas.height!==height;
     if(replace){
      canvas=document.createElement('canvas');canvas.className='optical-glass-layer';
      canvas.setAttribute('aria-hidden','true');
      canvas.width=width;canvas.height=height;
     }
     const ctx=canvas.getContext('2d');
     ctx.globalCompositeOperation='copy';
     ctx.drawImage(atlas,x,y,width,height,0,0,width,height);
     if(replace){
      const previous=displays.get(element);
      if(previous)previous.replaceWith(canvas);
      else element.prepend(canvas);
      displays.set(element,canvas);
     }
     if(signature)fingerprints.set(element,signature);
     if(!element.classList.contains('optical-glass'))element.classList.add('optical-glass');
    }
   }
  }catch{unavailable=true;clear()}
 }
 atlas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();lost=true;renderer=null;textureKey='';clear();
 });
 atlas.addEventListener('webglcontextrestored',()=>{lost=false;schedule()});
 const observe=new MutationObserver(schedule);
 observe.observe(screen,{attributes:true,attributeFilter:['class','data-wp']});
 observe.observe(document.body,{attributes:true,attributeFilter:['class']});
 observe.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-os']});
 for(const element of screen.querySelectorAll('.app'))observe.observe(element,{attributes:true,attributeFilter:['class','data-maximized']});
 screen.addEventListener('glass-layout',schedule);
 observe.observe(screen.querySelector('#weather-widget'),{attributes:true,attributeFilter:['data-weather-theme']});
 new MutationObserver(events=>{
  if(events.some(event=>[...event.addedNodes,...event.removedNodes]
     .some(node=>node.nodeType===1&&!node.classList.contains('optical-glass-layer'))))schedule();
 }).observe(scroll,{childList:true});
 const sizes=new ResizeObserver(schedule);
 sizes.observe(screen);
 for(const element of screen.querySelectorAll('.dock,.home .w,.pan'))sizes.observe(element);
 for(const preference of [motion,transparency,coarse])preference.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 for(const event of ['transitionend','transitioncancel','animationend','animationcancel']){
  screen.addEventListener(event,e=>{if(e.target.matches(lensSelector+',.app,.home'))schedule()});
 }
 scroll.addEventListener('scroll',()=>{
  scrolling=true;clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{scrolling=false;schedule()},90);
 },{passive:true});
 screen.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!displays.size)return;
  const target=desktop()?e.target.closest(lensSelector):null;
  if(desktop()&&!target&&!light)return;
  if(light&&light.target===target&&Math.hypot(light.x-e.clientX,light.y-e.clientY)<4)return;
  light=desktop()&&!target?null:{x:e.clientX,y:e.clientY,target};schedule();
 },{passive:true});
 screen.addEventListener('pointerleave',()=>{if(light){light=null;schedule()}});
 screen.addEventListener('pointerdown',e=>{
  press=e.target.closest(lensSelector);
  if(press){light={x:e.clientX,y:e.clientY,target:press};schedule()}
 },{passive:true});
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{
  if(press){press=null;schedule()}
 },{passive:true});
 schedule();
}
