const key='bcm.os.layout';
export function createLayout({grid,dock,home,defaults,icon,contactShortcuts}) {
 let state={grid:[...defaults.grid],folder:[],widgets:true};
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&[...saved.grid,...(saved.dock||[]),...saved.folder].includes('lab')){
   for(const area of ['grid','dock','folder']){
    saved[area]=saved[area].filter(id=>id!=='calculadora').map(id=>id==='lab'?'proyectos':id==='proyectos'?'instagram':id);
   }
  }
  if(saved){
   const valid=new Set([...defaults.grid,'instagram']);
   const seen=new Set();
   const unique=ids=>ids.map(id=>id==='proyectos'||id==='bsmt'?'store':id).filter(id=>{
    if(!valid.has(id)||seen.has(id))return false;
    seen.add(id);return true;
   });
   const grid=unique(saved.grid),folder=unique(saved.folder);
   grid.push(...unique((saved.dock||[]).filter(id=>id!=='instagram')));
   grid.push(...defaults.grid.filter(id=>!seen.has(id)));
   state={grid,folder,widgets:saved.widgets!==false};
  }
 }catch{}
 let editing=false,gesture,frame=0;
 const folder=document.querySelector('#folder');
 function render(){
  grid.innerHTML=state.grid.map(id=>icon(id)).join('')+(state.folder.length?'<button class="ic" data-folder><i class="glass tl">▦</i><span>Carpeta</span></button>':'');
  dock.innerHTML=contactShortcuts;
  home.querySelector('.wg').hidden=!state.widgets;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
 function edit(value){
  editing=value;
  grid.toggleAttribute('data-editing',value);
  document.querySelector('#layout-done').hidden=!value;
 }
 document.querySelector('#layout-done').onclick=()=>edit(false);
 home.addEventListener('click',e=>{
  if(e.target.closest('[data-folder]')){
   folder.querySelector('.grid').innerHTML=state.folder.map(id=>icon(id)).join('');
   folder.showModal();
  }
 });
 folder.querySelector('[data-close-folder]').onclick=()=>folder.close();
 folder.addEventListener('click',e=>{if(e.target.closest('[data-open]'))folder.close()});
 {
  const list=grid;
  list.addEventListener('pointerdown',e=>{
   const item=e.target.closest('.ic[data-open]');
   if(!item||!e.isPrimary||e.button!==0||gesture)return;
   const lift=()=>{edit(true);gesture.ready=true;item.setPointerCapture(e.pointerId);item.classList.add('icon-lift')};
   gesture={item,list,id:e.pointerId,x:e.clientX,y:e.clientY,ready:false,timer:0};
   if(editing)lift();else gesture.timer=setTimeout(lift,420);
  });
  list.addEventListener('pointermove',e=>{
   if(gesture?.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   if(!gesture.ready){if(Math.hypot(dx,dy)>8){clearTimeout(gesture.timer);gesture=null}return}
   gesture.dx=dx;gesture.dy=dy;
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0;if(gesture?.ready)gesture.item.style.transform=`translate3d(${gesture.dx}px,${gesture.dy}px,0) scale(1.08)`;
   });
  },{passive:true});
  const finish=(e,canceled=false)=>{
   if(gesture?.id!==e.pointerId)return;
   const {item,list,ready,timer}=gesture;gesture=null;clearTimeout(timer);cancelAnimationFrame(frame);frame=0;
   item.classList.remove('icon-lift');item.style.removeProperty('transform');
   if(!ready||canceled)return;
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ic[data-open], .ic[data-folder]');
   if(!target||target.parentElement!==list||target===item)return;
   const ids=state.grid,id=item.dataset.open;
   if(target.hasAttribute('data-folder')){ids.splice(ids.indexOf(id),1);state.folder.push(id)}
   else if(target.dataset.open){const index=ids.indexOf(target.dataset.open);ids.splice(ids.indexOf(id),1);ids.splice(index,0,id)}
   save();render();
  };
  list.addEventListener('pointerup',finish);
  for(const type of ['pointercancel','lostpointercapture','pointerleave'])list.addEventListener(type,e=>{
   if(type!=='pointerleave'||!gesture?.ready)finish(e,true);
  });
  list.addEventListener('contextmenu',e=>{if(gesture||editing)e.preventDefault()});
  list.addEventListener('click',e=>{if(editing&&e.target.closest('[data-open]')){e.preventDefault();e.stopPropagation()}},true);
 }
 render();
 return {
  controls:()=>`<details class="row"><summary><b>Distribución del escritorio</b></summary><button class="btn" data-layout="edit">Editar iconos</button><button class="btn" data-layout="widgets">${state.widgets?'Ocultar':'Mostrar'} widgets</button><button class="btn" data-layout="restore">Restaurar</button><label>Agregar app a carpeta <select data-folder-choice><option value="">Seleccionar</option>${state.grid.map(id=>`<option value="${id}">${new DOMParser().parseFromString(icon(id),'text/html').querySelector('.ic span').textContent}</option>`).join('')}</select></label></details>`,
  action(action){
   if(action==='edit'){edit(true);return}
   if(action==='widgets')state.widgets=!state.widgets;
   if(action==='restore'){state={grid:[...defaults.grid],folder:[],widgets:true};edit(false)}
   save();render();
  },
  add(id){
   if(!state.grid.includes(id))return;
   state.grid=state.grid.filter(item=>item!==id);state.folder.push(id);save();render();
  },
 };
}
