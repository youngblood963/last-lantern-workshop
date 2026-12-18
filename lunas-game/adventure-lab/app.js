'use strict';
const packages=AdventurePackages.map(AdventureEngine.clone), select=document.getElementById('packages'),host=document.getElementById('reader'),msg=document.getElementById('message');let app;const mode=document.getElementById('mode');
function show(i){try{const d=packages[i];const errors=AdventureEngine.validate(d).filter(x=>x.level==='error');if(errors.length)throw Error(errors.map(x=>x.message).join('; '));app?.destroy();app=mode.value==='bedtime'?AdventureBedtime.mount(host,d,{onExit:()=>{mode.value='adventure';show(i);}}):AdventureReader.mount(host,d);msg.textContent='';}catch(e){msg.textContent=e.message;}}
function options(){select.replaceChildren(...packages.map((d,i)=>new Option(d.title,i)));}
mode.onchange=()=>show(Number(select.value));select.onchange=()=>show(Number(select.value));document.getElementById('import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>24_000_000)throw Error('File is too large.');const d=AdventureEngine.readPackage(await f.text());packages.push(d);options();select.value=packages.length-1;show(packages.length-1);}catch(err){msg.textContent=err.message;}finally{e.target.value='';}};
options();show(0);
