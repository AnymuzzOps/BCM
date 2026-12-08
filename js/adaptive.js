export function createAdaptive(screen, {activate, action, change}) {
 const root=document.documentElement;
 const desktop=matchMedia('(min-width: 1050px) and (min-height: 550px) and (pointer: fine)');
 const tablet=matchMedia('(min-width: 700px) and (min-height: 600px)');
 const windows=new Map();
 const home=screen.querySelector('.home');
 let order=[];
 let gesture, frame=0;
 const mode=()=>desktop.matches?'desktop':tablet.matches?'tablet':'mobile';
 function limits(){
  const css=getComputedStyle(screen);
  const px=name=>Number.parseFloat(css.getPropertyValue('--desktop-window-'+name));
  const gutter=px('gutter');
  return {left:gutter,top:px('top'),right:screen.clientWidth-gutter,bottom:screen.clientHeight-px('dock'),
   minWidth:px('min-width'),minHeight:px('min-height')};
 }
 const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
 const opticalUpdate=()=>screen.dispatchEvent(new Event('glass-layout'));
 function place(entry,rect,bounds=limits()){
  const {left,top,right,bottom,minWidth,minHeight}=bounds;
  const width=clamp(rect.width,Math.min(minWidth,right-left),right-left);
  const height=clamp(rect.height,Math.min(minHeight,bottom-top),bottom-top);
  const x=clamp(rect.x,left,right-width);
  const y=clamp(rect.y,top,bottom-height);
  entry.rect={x,y,width,height};
  for(const [name,value] of Object.entries(entry.rect))entry.element.style.setProperty('--window-'+name,value+'px');
 }
 function initial(entry){
  const {left,top,right,bottom}=limits();
  const css=getComputedStyle(entry.element);
  const size=name=>Number.parseFloat(css.getPropertyValue('--desktop-window-'+name));
  const workspaceHeight=bottom-top;
  const widgetEnd=home.offsetLeft+home.offsetWidth;
  const width=Math.min(size('width-cap'),(right-left)*size('width-ratio'));
  const height=Math.min(size('height-cap'),workspaceHeight*size('height-ratio'));
  const offset=(order.length%4)*25;
  return {x:Math.min(Math.max(widgetEnd+16,(right-width)*.62),right-width)+offset,y:top+14+offset,width,height};
 }
 function syncOrder(){
  order.forEach((id,index)=>windows.get(id).element.style.zIndex=desktop.matches?String(index+1):'');
 }
 function select(id){
  order=[...order.filter(item=>item!==id),id];
  syncOrder();
 }
 function setWindow(entry,state){entry.state=state;entry.element.dataset.window=state}
 function stopGesture(event){
  if(!gesture||(event&&gesture.id!==event.pointerId))return;
  cancelAnimationFrame(frame);frame=0;
  if(gesture.next)place(gesture.entry,gesture.next);
  gesture.entry.element.style.removeProperty('translate');
  gesture.entry.element.removeAttribute('data-moving');
  const {handle,id}=gesture;gesture=null;
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  opticalUpdate();
 }
 function bindGesture(handle,entry,resize){
  handle.addEventListener('pointerdown',event=>{
   if(!desktop.matches||event.button!==0||!event.isPrimary||(!resize&&event.target.closest('button'))||entry.maximized)return;
   activate(entry.id,false);
   stopGesture();
   gesture={entry,resize,handle,id:event.pointerId,x:event.clientX,y:event.clientY,start:{...entry.rect},bounds:limits()};
   handle.setPointerCapture(event.pointerId);
   handle.focus({preventScroll:true});
   event.preventDefault();
  });
  handle.addEventListener('pointermove',event=>{
   if(gesture?.id!==event.pointerId)return;
   const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
   const start=gesture.start;
   const {left,top,right,bottom}=gesture.bounds;
   if(!gesture.resize){
    gesture.next={...start,x:clamp(start.x+dx,left,right-start.width),y:clamp(start.y+dy,top,bottom-start.height)};
   }else{
    gesture.next={...start,width:Math.min(start.width+dx,right-start.x),height:Math.min(start.height+dy,bottom-start.y)};
   }
   gesture.entry.element.setAttribute('data-moving','');
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0;
    const {entry,next,start,resize,bounds}=gesture;
    if(resize)place(entry,next,bounds);
    else entry.element.style.translate=(next.x-start.x)+'px '+(next.y-start.y)+'px';
   });
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,stopGesture);
  handle.addEventListener('keydown',event=>{
   const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   const direction=directions[event.key];
   if(event.target!==handle||!desktop.matches||!direction||entry.maximized)return;
   event.preventDefault();
   const [dx,dy]=direction.map(axis=>axis*(event.shiftKey?32:10));
   const {x,y,width,height}=entry.rect;
   const {right,bottom}=limits();
   place(entry,resize?{x,y,width:Math.min(right-x,width+dx),height:Math.min(bottom-y,height+dy)}:{x:x+dx,y:y+dy,width,height});
   opticalUpdate();
  });
 }
 function update(){
  const next=mode(),previous=root.dataset.os;
  if(next===previous)return;
  stopGesture();
  root.dataset.os=next;
  if(next==='desktop')for(const entry of windows.values()){
   if(entry.state==='open'&&!entry.rect)place(entry,initial(entry));
   if(entry.rect)place(entry,entry.rect);
  }
  syncOrder();
  change(next,previous);
 }
 for(const query of [desktop,tablet])query.addEventListener('change',update);
 let resizeFrame=0;
 new ResizeObserver(()=>{
  if(!desktop.matches||resizeFrame)return;
  resizeFrame=requestAnimationFrame(()=>{
   resizeFrame=0;
   if(!desktop.matches)return;
   stopGesture();
   const bounds=limits();
   for(const entry of windows.values())if(entry.rect)place(entry,entry.rect,bounds);
   opticalUpdate();
  });
 }).observe(screen);
 return {
  init:update,
  get desktop(){return desktop.matches},
  register(id,element,name){
   const title=document.createElement('div');
   title.className='window-title';title.tabIndex=0;
   title.setAttribute('aria-label','Mover ventana de '+name+' con las flechas');
   const label=document.createElement('span');
   label.textContent=name;
   const buttons=document.createElement('div');buttons.className='window-actions';
   const commands=[['close','Cerrar'],['minimize','Minimizar'],['maximize','Maximizar']];
   const entry={id,element,state:'closed',maximized:false};
   for(const [command,text] of commands){
    const button=document.createElement('button');button.type='button';
    button.dataset.windowAction=command;button.setAttribute('aria-label',text+' '+name);
    button.title=text;
    button.onclick=()=>action(id,command);
    if(command==='maximize')entry.maxButton=button;
    buttons.append(button);
   }
   title.append(buttons,label);
   const resize=document.createElement('button');resize.type='button';resize.className='window-resize';
   resize.setAttribute('aria-label','Redimensionar ventana de '+name+' con las flechas');
   element.prepend(title);element.append(resize);
   bindGesture(title,entry,false);bindGesture(resize,entry,true);
   title.addEventListener('dblclick',event=>{if(!event.target.closest('button'))action(id,'maximize')});
   element.addEventListener('pointerdown',event=>{
    if(!desktop.matches||entry.state!=='open'||event.target.closest('[data-window-action]'))return;
    activate(id,false);
    if(!element.contains(document.activeElement)&&!event.target.closest('button,a,input,select,textarea,[tabindex]')){
     element.querySelector('.sc').focus({preventScroll:true});
    }
   },true);
   element.addEventListener('focusin',()=>{if(desktop.matches&&entry.state==='open')activate(id,false)});
   windows.set(id,entry);
  },
  open(id){
   const entry=windows.get(id);
   if(!entry.rect)place(entry,initial(entry));
   setWindow(entry,'open');select(id);
  },
  focus:select,
  state:id=>windows.get(id).state,
  park(id){
   const entry=windows.get(id);
   const dockItem=screen.querySelector('.desktop-dock-apps [data-open="'+id+'"]')||screen.querySelector('#dock');
   const destination=dockItem.getBoundingClientRect(),bounds=entry.element.getBoundingClientRect();
   entry.element.style.setProperty('--minimize-x',destination.left+destination.width/2-bounds.left-bounds.width/2+'px');
   entry.element.style.setProperty('--minimize-y',destination.top+destination.height/2-bounds.top-bounds.height/2+'px');
   setWindow(entry,'minimized');
  },
  dismiss(id){setWindow(windows.get(id),'closed');order=order.filter(item=>item!==id);syncOrder()},
  foremost:()=>order.findLast(id=>windows.get(id).state==='open')||null,
  maximize(id){
   const entry=windows.get(id);entry.maximized=!entry.maximized;
   entry.element.toggleAttribute('data-maximized',entry.maximized);
   const text=entry.maximized?'Restaurar':'Maximizar';
   entry.maxButton.title=text;
   entry.maxButton.setAttribute('aria-label',text+' '+entry.element.getAttribute('aria-label'));
   opticalUpdate();
  },
 };
}
