/* PLAYTEST Corvette scene art and plate typography. Coordinates refer to each sprite, not the viewport. */
(()=>{
 'use strict';
 const layouts=globalThis.Route127CombatLayouts;
 if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||!layouts)return;
 const quest=CorvetteRestoration;
 // Interior plate corners (top-left, top-right, bottom-left) in the asset frame.
 const corners={
  restored:[862,397,951,390,857,437],
  pickup:[877,410,950,404,871,447]
 };
 const ns='http://www.w3.org/2000/svg';
 const svg=(tag,attributes={})=>{
  const node=document.createElementNS(ns,tag);
  for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
  return node;
 };
 function plate(name,points,aspect){
  const [x,y,right,top,left,bottom]=points.map((value,index)=>value/(index%2?612:1088));
  const group=svg('g',{transform:`matrix(${(right-x)*10} ${(top-y)*aspect/100} ${(left-x)*25} ${(bottom-y)*aspect/40} ${x*1000} ${y*aspect})`});
  const text=svg('text',{x:50,y:21,'text-anchor':'middle','dominant-baseline':'central',
   'font-size':28,'font-weight':700,fill:'#241e1b',stroke:'#fff1cd','stroke-width':.32,'paint-order':'stroke',
   'font-family':'Saira Stencil One, monospace','lengthAdjust':'spacingAndGlyphs','textLength':Math.min(94,Array.from(name).length*14)});
  text.textContent=name.toUpperCase();group.append(text);return group;
 }
 let layer,rendered;
 function placement(scene,color,device){
  const id='corvette:'+scene,row=layouts.rows.get(id);
  const variant=row.variants.find(entry=>entry.units[0].endsWith('-'+color+'.webp'));
  const path=variant.units[0],key=layouts.unitKey(path,0);
  const [x,y,width,height,scale,flip,z]=row.initialPositions[0];
  return {path,box:layouts.get(id,'approach',device)[key]||{x,y,width,height,scale,flip,z}};
 }
 function showing(){
  const q=quest.state();
  if(!q.complete)return null;
  if(stage==='corvetteRescue'&&q.rescueUI?.trip)return 'pickup';
  if(quest.viewing())return 'restored';
  return null;
 }
 const originalContext=GraphicalUI.context;
 GraphicalUI.context=function(...args){
  return stage==='corvetteRescue'?null:originalContext.apply(this,args);
 };
 const originalSync=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){
  const result=originalSync.apply(this,args);
  const scene=showing(),frame=this.element?.frame,figure=this.element?.figure;
  if(!scene||!frame||frame.hidden||!figure){layer?.remove();layer=null;rendered=null;return result;}
  const {paint:color,name}=quest.state();
  const device=matchMedia('(max-width:600px)').matches?'phone':'desktop';
  const {path,box}=placement(scene,color,device),key=[path,name,device].join('/');
  if(!layer||rendered!==key){
   layer?.remove();
   const aspect=562.5;
   layer=svg('svg',{viewBox:'0 0 1000 '+aspect,role:'img','aria-label':
    (scene==='pickup'?'Astrid in ':'')+CORVETTE_PAINT[color].replace(/ Paint$/,'')+' Corvette'+(name?' · '+name:'')});
   layer.classList.add('r127-corvette-sprite');layer.dataset.scene=scene;layer.dataset.color=color;
   const src=new URL(path,layouts.root).href;
   const image=svg('image',{width:1000,height:aspect});
   image.setAttribute('href',globalThis.LastLanternArtwork?.resolve(src,layouts.root)??src);
   layer.append(image);
   if(name)layer.append(plate(name,corners[scene],aspect));
   figure.append(layer);rendered=key;
  }
  Object.assign(layer.style,{position:'absolute',left:box.x+'%',top:box.y+'%',width:box.width+'%',height:box.height+'%',
   zIndex:String(box.z),pointerEvents:'none',transform:`translate(-50%,-50%) scale(${box.scale})`});
  if(box.flip)layer.style.transform+=' scaleX(-1)';
  const lettering=layer.querySelector('text');
  if(lettering)lettering.setAttribute('transform',box.flip?'translate(100 0) scale(-1 1)':'');
  return result;
 };
 const previousLoad=loadGame;
 loadGame=function(...args){
  const previousFlags=player.flags;
  const result=previousLoad.apply(this,args);
  const restore=value=>{
   if(player.flags!==previousFlags&&stage==='corvetteRescue'){
    // The generic road loader can redraw an older numbered menu after the
    // pickup stage loads. Publish the actual saved confirmation or ride.
    outputQueue=outputQueue.then(()=>{
     if(stage==='corvetteRescue'){quest.rescueMenu();GraphicalUI.schedule();}
    });
   }
   return value;
  };
  return result?.then?result.then(restore):restore(result);
 };
 const previousEnabled=FocusedEntry.enabled;
 FocusedEntry.enabled=function(...args){
  return previousEnabled.apply(this,args)||quest.viewing()&&quest.state().naming===true;
 };
 const previousDescribe=FocusedEntry.describe;
 FocusedEntry.describe=function(...args){
  const descriptor=previousDescribe.apply(this,args);
  if(descriptor?.key!=='corvette-name')return descriptor;
  return {...descriptor,title:'Name the Corvette',label:'License plate name',maxLength:7,hint:CORVETTE_NAME_HINT,
   validate:value=>quest.validName(value)?'':CORVETTE_NAME_HINT,cancel:()=>quest.cancelName()};
 };
 const previousOpen=FocusedEntry.open;
 FocusedEntry.open=function(descriptor,...args){
  const result=previousOpen.call(this,descriptor,...args);
  if(descriptor.key!=='corvette-name'||!this.field||this.request!==descriptor)return result;
  const field=this.field,submit=this.submitButton;
  const preview=svg('svg',{viewBox:'0 0 220 68',width:'220',height:'68',role:'img','aria-label':'Live license plate preview'});
  preview.style.cssText='display:block;margin:4px auto;max-width:100%';
  preview.append(svg('rect',{x:1,y:1,width:218,height:66,rx:7,fill:'#d2bc92',stroke:'#786849','stroke-width':2}));
  preview.append(svg('circle',{cx:10,cy:10,r:2,fill:'#554839'}),svg('circle',{cx:210,cy:10,r:2,fill:'#554839'}));
  const lettering=svg('text',{x:110,y:37,'text-anchor':'middle','dominant-baseline':'central','font-family':'Saira Stencil One, monospace','font-weight':700,'font-size':32,fill:'#29201b'});
  preview.append(lettering);field.closest('label').after(preview);
  submit.textContent='Confirm Name';
  const update=()=>{
   const start=field.selectionStart,end=field.selectionEnd,upper=field.value.replace(/[a-z]/g,letter=>letter.toUpperCase());
   if(field.value!==upper){field.value=upper;field.setSelectionRange(start,end);}
   lettering.textContent=upper;
   preview.setAttribute('aria-label','Live license plate preview'+(upper?' · '+upper:''));
   submit.disabled=!quest.validName(upper);
  };
  field.addEventListener('input',update);update();
  return result;
 };
})();
