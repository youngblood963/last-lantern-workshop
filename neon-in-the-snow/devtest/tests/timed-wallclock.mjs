import assert from 'node:assert/strict';
import {fresh,serialize,load,key} from '../state.mjs?v=pixel-prototype-1';
import {opening} from '../data/mall.mjs?v=pixel-prototype-1';
import {receive} from '../economy.mjs?v=pixel-prototype-1';
import {project,deliverAll,startRestoration,tickRestoration,progress} from '../timed-restoration.mjs';
let s=fresh();s.intro=opening.length;s.location='201';s.inside=true;s.era='future';
const p=project(s,'201');for(const stage of p.plan){for(const [item,n] of Object.entries(stage.materials))receive(s,item,n);for(const item of stage.tools)receive(s,item,1);}
deliverAll(s,'201');const started=Date.now();assert.equal(startRestoration(s,'201',started),'Restoration started.');
console.log('Started',new Date(started).toISOString());
let last=0;
while(!progress(s,'201').complete){
 await new Promise(r=>setTimeout(r,200));tickRestoration(s);
 const seconds=Math.floor((Date.now()-started)/1000);
 if(seconds>=last+30){last=seconds;console.log(seconds+'s',progress(s,'201'));}
 if(seconds===30&&s.era==='future'){s.era='past';s.location='106';s=load({getItem:k=>k===key?serialize(s):null});}
 if(seconds>310)throw Error('Timed out');
}
assert.ok(Date.now()-started>=300000);assert.ok(Date.now()-started<302000);console.log('PASS actual elapsed',Date.now()-started,'ms; save/reload and 1986 location');
