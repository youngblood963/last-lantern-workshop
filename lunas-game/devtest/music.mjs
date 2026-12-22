const KEY='llw.wbw.music.v1';
export function setupMusic(storage,doc=document){
 let pref={on:true,volume:30};try{const p=JSON.parse(storage?.getItem(KEY)||'null');if(p&&typeof p.on==='boolean'&&Number.isFinite(p.volume))pref={on:p.on,volume:Math.max(0,Math.min(100,p.volume))};}catch{}
 const audio=doc.getElementById('theme'),toggle=doc.getElementById('music-toggle'),volume=doc.getElementById('music-volume'),percent=doc.getElementById('music-percent'),status=doc.getElementById('music-status');let activated=false,playing=false;
 function sync(){audio.volume=pref.volume/100;audio.muted=!pref.on;toggle.textContent=pref.on?'Music On':'Music Off';toggle.setAttribute('aria-pressed',String(pref.on));volume.value=pref.volume;percent.textContent=pref.volume+'%';}
 function save(){try{storage?.setItem(KEY,JSON.stringify(pref));}catch{}}
 function pause(){audio.pause();playing=false;}
 async function start(){if(!activated||!pref.on||doc.hidden||playing)return;playing=true;try{await audio.play();if(!pref.on||doc.hidden)pause();status.textContent='';}catch{playing=false;status.textContent='Music is unavailable or requires another interaction.';}}
 function gesture(){activated=true;start();}
 toggle.addEventListener('click',()=>{pref.on=!pref.on;sync();save();if(pref.on)gesture();else pause();});
 volume.addEventListener('input',()=>{pref.volume=Number(volume.value);sync();save();});
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();else start();});window.addEventListener('pagehide',pause);window.addEventListener('pageshow',start);
 doc.addEventListener('click',e=>{if(e.target!==toggle&&e.target!==volume)gesture();});doc.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')gesture();});
 audio.addEventListener('error',()=>{playing=false;status.textContent='The optional theme could not load.';});sync();return {gesture};
}
