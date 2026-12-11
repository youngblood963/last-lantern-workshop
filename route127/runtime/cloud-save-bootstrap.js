/* WO61 staged wiring for the existing R13 account and snapshot adapter. */
(()=>{
 'use strict';
 const script=document.currentScript;
 const client=script?.dataset.route127Client;
 const params=new URLSearchParams(location.search);
 if(params.get('offline')==='1')return;

 const origin=location.origin;
 const local=(port)=>origin==='https://localhost:'+port||origin==='https://127.0.0.1:'+port;
 const hostedDev=origin==='https://lastlanternworkshop.com';
 const dev=client==='devtest'&&/^\/route127\/devtest\/(?:index\.html)?$/.test(location.pathname)&&
  globalThis.ROUTE127_ENV?.name==='DEVTEST'&&(hostedDev||local(8787));
 // Hosted clients deliberately use one account and character through the existing save route.
 const release=client==='playtest'&&/^\/route127\/playtest\/(?:index\.html)?$/.test(location.pathname)&&
  globalThis.ROUTE127_ENV?.name==='PLAYTEST'&&globalThis.ROUTE127_ENV.backend===true&&
  (hostedDev||local(8788));
 if(!dev&&!release)return;

 const adapter=document.createElement('script');
 const version=release?'online-archive-repair-1-credits-1':dev&&document.getElementById?.('route127-cloud-login')?'dev-archive-repair-1-credits-1':'direct-archive-repair-1-credits-1';
 adapter.src=new URL('../online-game/cloud-dev.js?v='+version,script.src).href;
 if(dev)adapter.dataset.route127Client='devtest';
 if(hostedDev)adapter.dataset.apiPrefix='/route127/devtest/api/';
 adapter.onerror=()=>{
  const message=document.createElement('p');
  message.setAttribute('role','status');
  message.textContent='Cloud adapter could not load. Reload before creating or loading a cloud character.';
  document.body.prepend(message);
 };
 if(release&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>document.head.append(adapter),{once:true});
 else document.head.append(adapter);
})();
