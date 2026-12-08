import {digest,recoveryPattern,saveEndpoint,validateCloudState} from './cloud-state.mjs?v=restoration-audit-1';

export const bindingKey='llw.neon-in-the-snow.devtest.cloud.v1';
export const archiveKey=bindingKey+'.previous';
const localLabel='Saved locally';
const pendingLabel='Cloud save pending';
const syncedLabel='Cloud save synchronized';
const unavailableLabel='Cloud save unavailable';
function token(){
 return Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,'0')).join('');
}
function checkRevision(value,needState){
 if(!Number.isSafeInteger(value?.revision)||value.revision<1||
    !Number.isSafeInteger(value.savedAt)||value.savedAt<1)throw Error(unavailableLabel+'.');
 if(needState)validateCloudState(value.state);
 return value;
}
export function recoveryLink(credential,href=location.href){
 const url=new URL('./',href);
 url.hash='recover='+credential;
 return url.href;
}
export function parseRecovery(input,href=location.href){
 const candidate=input.trim();
 if(recoveryPattern.test(candidate))return candidate;
 try{
  const url=new URL(candidate);
  const home=new URL('./',href);
  const match=url.hash.match(/^#recover=([a-f0-9]{64})$/);
  if(url.origin===home.origin&&[home.pathname,home.pathname+'index.html'].includes(url.pathname)&&match)return match[1];
 }catch{}
 throw Error('Enter a valid Neon in the Snow DEVTEST recovery link.');
}

export function cloudSaves({storage,fetcher=fetch,localState,replaceLocal,status=()=>{},onConflict=()=>{},schedule=setTimeout,cancel=clearTimeout}){
 let binding,timer,inFlight,blocked=null,retry=0;
 function archives(){
  try{
   const value=JSON.parse(storage.getItem(archiveKey)||'[]');
   return Array.isArray(value)?value.filter(item=>recoveryPattern.test(item?.credential||'')&&Number.isSafeInteger(item.revision)&&item.revision>0):[];
  }catch{return [];}
 }
 function removeArchive(credential){
  const left=archives().filter(item=>item.credential!==credential);
  if(left.length)storage.setItem(archiveKey,JSON.stringify(left));
  else storage.removeItem(archiveKey);
 }
 try{
  const candidate=JSON.parse(storage.getItem(bindingKey));
  if(recoveryPattern.test(candidate?.credential||'')&&Number.isSafeInteger(candidate.revision)&&candidate.revision>=0)binding=candidate;
 }catch{}
 function connect(next){
  storage.setItem(bindingKey,JSON.stringify(next));
  binding=next;
 }
 async function request(credential,method='GET',body){
  const res=await fetcher(saveEndpoint,{method,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
   signal:AbortSignal.timeout(12_000),
   headers:{Authorization:'Bearer '+credential,...(body?{'Content-Type':'application/json'}:{})},body});
  const value=await res.json().catch(()=>null);
  if(res.status===409&&method==='PUT')return {conflict:checkRevision(value,true)};
  if(res.status===404)throw Error('No cloud save was found for this recovery link.');
  if(!res.ok)throw Error(unavailableLabel+'. Your local progress is still available.');
  return checkRevision(value,method==='GET');
 }
 function queue(delay=1800){
  if(!binding||binding.paused||blocked)return;
  cancel(timer);
  timer=schedule(()=>{timer=null;void sync();},delay);
 }
 async function saveVersion(expected,state,credential=binding.credential){
  const serialized=validateCloudState(state);
  const fingerprint=await digest(serialized);
  const result=await request(credential,'PUT',JSON.stringify({revision:expected,state}));
  if(result.conflict){
   blocked={...result.conflict,credential};
   status(pendingLabel);
   onConflict();
   return false;
  }
  connect({credential,revision:result.revision,savedAt:result.savedAt,fingerprint});
  return true;
 }
 function sync(){
  if(inFlight)return inFlight;
  if(!binding||binding.paused||blocked)return Promise.resolve(false);
  inFlight=(async()=>{
   try{
    await Promise.resolve();
    const state=localState();
    if(!state)return false;
    const serialized=validateCloudState(state);
    if(binding.fingerprint===await digest(serialized)){
     status(syncedLabel);
     return true;
    }
    status(pendingLabel);
    if(!await saveVersion(binding.revision,JSON.parse(serialized)))return false;
    retry=0;
    const latest=localState();
    if(latest&&JSON.stringify(latest)!==serialized){status(pendingLabel);queue();}
    else status(syncedLabel);
    return true;
   }catch{
    status(unavailableLabel);
    queue(Math.min(60_000,3000*2**Math.min(retry++,5)));
    return false;
   }finally{inFlight=null;}
  })();
  return inFlight;
 }
 async function applyCloud(candidate,expectedLocal){
  if(inFlight)await inFlight;
  const fingerprint=await digest(validateCloudState(candidate.state));
  const next={credential:candidate.credential,revision:candidate.revision,savedAt:candidate.savedAt,fingerprint};
  const previous=binding;
  connect({...next,paused:true});
  try{replaceLocal(candidate.state,{expectedLocal,savedAt:candidate.savedAt});}
  catch(error){
   if(previous)connect(previous);
   else{storage.removeItem(bindingKey);binding=undefined;}
   throw error;
  }
  blocked=null;
  connect(next);
  removeArchive(candidate.credential);
  status(syncedLabel);
 }
 return {
  credential:()=>binding?.revision>0?binding.credential:undefined,
  archives,
  async prepareNewCampaign(){
   if(inFlight)await inFlight;
   cancel(timer);timer=null;
   const candidate=blocked||binding;
   if(candidate&&candidate.revision>0){
    const existing=archives().filter(item=>item.credential!==candidate.credential);
    storage.setItem(archiveKey,JSON.stringify([{credential:candidate.credential,revision:candidate.revision,savedAt:candidate.savedAt},...existing]));
   }
   if(binding)storage.removeItem(bindingKey);
   binding=undefined;blocked=null;retry=0;
   status(localLabel);
  },
  conflict:()=>blocked,
  localSaved(){
   status(binding?pendingLabel:localLabel);
   queue();
  },
  resume(){if(binding?.paused)status(unavailableLabel);else if(binding)queue(0);else status(localLabel);},
  async enable(){
   if(binding?.paused)throw Error('Restore the cloud save again to reconnect this device.');
   if(!binding)connect({credential:token(),revision:0});
   const ok=await sync();
   if(!ok)throw Error(blocked?'Compare the two saves before continuing.':unavailableLabel+'. Your local progress is still available.');
   return binding.credential;
  },
  async preview(credential){
   if(!recoveryPattern.test(credential))throw Error('Enter a valid recovery link.');
   const saved=await request(credential);
   return {...saved,credential};
  },
  restore:applyCloud,
  async keepLocal(expectedLocal){
   if(!blocked)throw Error('There is no conflict to resolve.');
   if(inFlight)await inFlight;
   if(JSON.stringify(localState())!==expectedLocal)throw Error('Local progress changed. Review both versions again.');
   const candidate=blocked;
   blocked=null;
   try{
    if(!await saveVersion(candidate.revision,JSON.parse(expectedLocal),candidate.credential))return false;
    status(syncedLabel);
    queue();
    return true;
   }catch(error){
    blocked=candidate;
    status(unavailableLabel);
    throw error;
   }
  }
 };
}
