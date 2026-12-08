import {parseRecovery,recoveryLink} from './cloud-save.mjs?v=restoration-audit-1';
import {saveDetails} from './cloud-state.mjs?v=restoration-audit-1';

const explanation='Your recovery link allows you to restore your mall on another device or recover your progress if your browser data is lost. Keep this link somewhere safe. Anyone with access to it may be able to access your saved game.';
const time=when=>when?new Date(when).toLocaleString():'Date unavailable';

export function cloudPanel({cloud,openPanel,text,button,returnOptions,returnGame,localState,localSummary,localDate,saveLocal}){
 let view;
 function open(title){
  const body=openPanel(title);
  view=document.createElement('section');
  view.className='cloud-panel';
  body.append(view);
  return view;
 }
 function actions(body){const row=document.createElement('div');row.className='panel-actions';body.append(row);return row;}
 function message(body,value){const node=text(body,value);node.setAttribute('role','status');return node;}
 function details(body,title,state,when){
  if(!state)return;
  const {day,points,survivors,savedAt}=saveDetails(state,when);
  const group=document.createElement('section');
  group.className='cloud-details';
  text(group,title,'h3');
  text(group,`Day ${day} · ${points} RP · ${survivors} survivors`);
  text(group,'Last saved '+time(savedAt));
  body.append(group);
 }
 function menu(){
  const body=open('Cloud Saves');
  text(body,'Keep an optional cloud copy of your mall. Local saving continues automatically. A New Game keeps a linked save here instead of overwriting it.');
  const note=message(body,'');
  const row=actions(body);
  button(cloud.credential()?'Sync Cloud Save':'Enable Cloud Saves',async event=>{
   const control=event.currentTarget;
   control.disabled=true;
   note.textContent='Saving…';
   try{
    if(!saveLocal())throw Error('Local saving is unavailable. Cloud saving was not enabled.');
    await cloud.enable();
    if(body.isConnected)information();
   }catch(error){
    if(body.isConnected){note.textContent=error.message;control.disabled=false;}
   }
  },row);
  button('Restore Cloud Save',()=>entry(),row);
  button('View Recovery Information',information,row);
  if(cloud.archives?.().length)button('Previous Cloud Saves · '+cloud.archives().length,archivesMenu,row);
  if(cloud.conflict())button('Compare Saves',()=>compare(cloud.conflict(),true),row);
  button('Return',returnOptions,row);
 }
 function archivesMenu(page=0){
  const body=open('Previous Cloud Saves');
  const saved=cloud.archives?.()||[];
  text(body,saved.length?'Choose a preserved cloud save to inspect and restore.':'No previous cloud saves are stored on this device.');
  const pageSize=6,visible=saved.slice(page*pageSize,(page+1)*pageSize);
  for(const item of visible){
   const label=item.savedAt?'Saved '+time(item.savedAt):'Saved cloud campaign';
   button(label,()=>entry(recoveryLink(item.credential)),body);
  }
  if(page>0)button('Previous',()=>archivesMenu(page-1),body);
  if((page+1)*pageSize<saved.length)button('More',()=>archivesMenu(page+1),body);
  button('Back',menu,body);
 }
 function information(){
  const body=open('Recovery Information');
  const credential=cloud.credential();
  if(!credential){
   text(body,'Enable Cloud Saves to create a personal recovery link.');
   button('Return',menu,actions(body));
   return;
  }
  const link=recoveryLink(credential);
  text(body,explanation);
  const label=text(body,'Personal recovery link','label');
  const field=document.createElement('input');
  field.type='text';
  field.readOnly=true;
  field.value=link;
  field.spellcheck=false;
  field.autocomplete='off';
  label.append(field);
  const note=message(body,'');
  const row=actions(body);
  button('Copy Recovery Link',async()=>{
   try{await navigator.clipboard.writeText(link);note.textContent='Recovery link copied.';}
   catch{field.focus();field.select();note.textContent='Select and copy the link above.';}
  },row);
  button('Display Recovery QR Code',async event=>{
   const control=event.currentTarget;
   control.disabled=true;
   try{
    const {default:qrCode}=await import('./vendor/qrcode.mjs');
    if(!body.isConnected)return;
    const qr=qrCode(0,'M');
    qr.addData(link);
    qr.make();
    const modules=qr.getModuleCount(),scale=5,margin=4;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=(modules+margin*2)*scale;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','Personal recovery QR code');
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='black';
    for(let y=0;y<modules;y++)for(let x=0;x<modules;x++){
     if(qr.isDark(y,x))ctx.fillRect((x+margin)*scale,(y+margin)*scale,scale,scale);
    }
    body.append(canvas);
   }catch{note.textContent='QR code unavailable. You can still copy the link.';control.disabled=false;}
  },row);
  button('Return to Game',returnGame,row);
 }
 function entry(provided=''){
  const body=open('Restore Cloud Save');
  const label=text(body,'Paste your recovery link','label');
  const field=document.createElement('input');
  field.type='password';
  field.autocomplete='off';
  field.spellcheck=false;
  field.value=provided;
  label.append(field);
  const note=message(body,'');
  const row=actions(body);
  const control=button('Find Cloud Save',lookUp,row);
  button('Return',menu,row);
  async function lookUp(){
   control.disabled=true;
   note.textContent='Looking up your mall…';
   try{
    const candidate=await cloud.preview(parseRecovery(field.value));
    if(body.isConnected)compare(candidate,false);
   }catch(error){
    if(body.isConnected){note.textContent=error.message;control.disabled=false;}
   }
  }
  if(provided)void lookUp();
 }
 function compare(candidate,isConflict){
  if(!candidate)return menu();
  const body=open(isConflict?'Compare Saves':'Restore Cloud Save');
  const local=localState();
  const expectedLocal=JSON.stringify(local);
  details(body,'This device',local?localSummary():null,localDate());
  details(body,'Cloud save',candidate.state,candidate.savedAt);
  text(body,local?'Choose Restore Cloud Save to replace progress on this device.':'Choose Restore Cloud Save to load this mall.');
  const note=message(body,'');
  const row=actions(body);
  async function commit(action){
   const controls=Array.from(row.querySelectorAll('button'));
   for(const control of controls)control.disabled=true;
   try{await action();}
   catch(error){
    note.textContent=error.message;
    for(const control of controls)control.disabled=false;
   }
  }
  button('Restore Cloud Save',()=>commit(async()=>{
   await cloud.restore(candidate,expectedLocal);
   returnGame();
  }),row);
  if(isConflict)button('Keep This Device’s Save',()=>commit(async()=>{
   if(!await cloud.keepLocal(expectedLocal))return compare(cloud.conflict(),true);
   returnGame();
  }),row);
  button('Cancel',menu,row);
 }
 return {menu,entry,refresh(){if(view?.isConnected&&view.parentElement.closest('dialog')?.open&&
    view.parentElement.parentElement.querySelector('#panel-title')?.textContent==='Cloud Saves')menu();}};
}
