/* Adventure Engine v1 — portable, story-independent data and state. */
(function(root){
'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const clone=o=>JSON.parse(JSON.stringify(o));
const idOK=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(x);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
const map=d=>new Map(arr(d.passages).map(p=>[p.id,p]));
const matches=(conditions,flags)=>arr(conditions).every(c=>flags[c.flag]===c.is);
const initial=d=>({passage:d.start,flags:Object.fromEntries(d.flags.map(f=>[f,false])),history:0});
const available=(p,s)=>p.ending?[]:p.choices.filter(c=>matches(c.when,s.flags));
const narrative=(p,s)=>arr(p.variants).find(v=>matches(v.when,s.flags))?.text??p.text;
function advance(d,s,index){
 const p=map(d).get(s.passage), c=p?.choices[index];
 if(!c||p.ending||!matches(c.when,s.flags)||!map(d).has(c.to))throw Error('Choice is unavailable.');
 const next={passage:c.to,flags:{...s.flags},history:s.history+1};
 for(const e of arr(c.set))next.flags[e.flag]=e.value;
 return next;
}
const safeSrc=(s,type)=>typeof s==='string'&&s.length<=12_000_000&&(
 (type==='image'?/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/:/^data:audio\/(?:mpeg|mp3|wav|ogg|webm|mp4);base64,[A-Za-z0-9+/=]+$/).test(s)
 || /^https:\/\/[^\s]+$/i.test(s) || /^(?!\/|\.\.)(?:[\w.-]+\/)*[\w.-]+$/.test(s));
function validate(d,limit=20000){
 const issues=[],add=(level,code,message,passage)=>issues.push({level,code,message,passage});
 const error=(c,m,p)=>add('error',c,m,p),warn=(c,m,p)=>add('warning',c,m,p);
 if(!obj(d)){error('format','Adventure must be a JSON object.');return issues;}
 if(d.schema!==1)error('format','Unsupported schema version.');
 if(!idOK(d.id)||!Number.isInteger(d.version)||d.version<1||typeof d.title!=='string'||!d.title.trim())error('metadata','A valid adventure ID, positive integer version, and title are required.');
 if(typeof d.author!=='string'||typeof d.description!=='string')error('metadata','Author and description must be text.');
 if(!['coastal','parchment','midnight','signal'].includes(d.theme))error('theme','Choose a supported theme.');
 if(!Array.isArray(d.flags)||d.flags.length>24||d.flags.some(f=>!idOK(f))||new Set(d.flags).size!==d.flags.length)error('flags','Flags must have unique, valid identifiers.');
 const flagSet=new Set(arr(d.flags));
 if(!obj(d.assets))error('assets','Assets must be an object.');
 const assets=obj(d.assets)?d.assets:{};
 for(const [key,a] of Object.entries(assets)){
  if(!idOK(key)||!obj(a)||!['image','audio'].includes(a.type)||!safeSrc(a.src,a.type))error('asset','Invalid asset reference: '+key);
 }
 const ref=(key,type,p,required=false)=>{if(!key){if(required)warn('asset','No '+type+' assigned.',p);return;}if(!own(assets,key)||assets[key]?.type!==type)error('asset','Missing or incorrect '+type+' asset: '+key,p);};
 ref(d.cover,'image',null,true);ref(d.music,'audio');
 if(!Array.isArray(d.passages)||!d.passages.length||d.passages.length>500){error('passages','Provide 1–500 passages.');return issues;}
 const ids=new Set();
 for(const p of d.passages){if(!obj(p)||!idOK(p.id)){error('identifier','Invalid passage identifier.');continue;}if(ids.has(p.id))error('duplicate','Duplicate passage ID: '+p.id,p.id);ids.add(p.id);}
 if(!ids.has(d.start))error('start','Starting passage is missing.');
 const conditions=(list,p,effect=false)=>{
  if(!Array.isArray(list)){error('condition','Condition/action list must be an array.',p);return;}
  const seen=new Map();
  for(const v of list){
   const val=effect?v?.value:v?.is;
   if(!obj(v)||!flagSet.has(v.flag)||typeof val!=='boolean')error('condition','Undefined flag or invalid boolean value.',p);
   else if(seen.has(v.flag)&&seen.get(v.flag)!==val)error('condition','Conflicting '+(effect?'flag actions':'conditions')+' for '+v.flag,p);
   else seen.set(v.flag,val);
  }
 };
 let endings=0;const endingIds=new Set();
 for(const p of d.passages){
  if(!obj(p))continue;const pid=p.id;
  if(typeof p.title!=='string'||!p.title.trim()||typeof p.text!=='string')error('passage','Passage requires a title and narrative text.',pid);
  ref(p.art,'image',pid,true);ref(p.audio,'audio',pid);
  if(!Array.isArray(p.choices)||p.choices.length>100||!Array.isArray(p.variants)||p.variants.length>100){error('passage','Choices and variants must be arrays.',pid);continue;}
  if(p.ending){if(!obj(p.ending)||!idOK(p.ending.id)||typeof p.ending.title!=='string'||!p.ending.title.trim())error('ending','Invalid ending definition.',pid);else{endings++;if(endingIds.has(p.ending.id))error('ending','Duplicate ending ID.',pid);endingIds.add(p.ending.id);}if(p.choices.length)error('ending','Endings cannot contain choices.',pid);}
  else if(!p.choices.length)error('dead-end','Non-ending passage has no choices.',pid);
  for(const c of p.choices){if(!obj(c)){error('choice','Malformed choice.',pid);continue;}if(typeof c.label!=='string'||!c.label.trim())error('choice','Choice label is missing.',pid);if(!ids.has(c.to))error('connection','Choice points to missing passage: '+c.to,pid);conditions(c.when,pid);conditions(c.set,pid,true);}
  for(const v of p.variants){if(!obj(v)||typeof v.text!=='string'){error('variant','Malformed narrative variant.',pid);continue;}conditions(v.when,pid);}
 }
 if(!endings)error('endings','No ending is defined.');
 if(issues.some(i=>i.level==='error'))return issues;
 const pm=map(d),seen=new Set(),queue=[initial(d)],reached=new Set(),endingReached=new Set(),traps=new Set(),reverse=new Map(),terminal=new Set(),statePassage=new Map();
 const key=s=>JSON.stringify([s.passage,...d.flags.map(f=>s.flags[f])]);
 let truncated=false;
 const queued=new Set([key(queue[0])]);
 for(let n=0;n<queue.length;n++){
  if(seen.size>=limit){truncated=true;break;}
  const s=queue[n],k=key(s);if(seen.has(k))continue;seen.add(k);statePassage.set(k,s.passage);
  const p=pm.get(s.passage);reached.add(p.id);
  if(p.ending){endingReached.add(p.id);terminal.add(k);continue;}
  const choices=available(p,s);if(!choices.length)traps.add(p.id);
  for(const c of choices){const next=advance(d,s,p.choices.indexOf(c)),nk=key(next);if(!reverse.has(nk))reverse.set(nk,new Set());reverse.get(nk).add(k);if(!queued.has(nk)){if(queued.size>=limit)truncated=true;else{queued.add(nk);queue.push(next);}}}
 }
 for(const p of d.passages)if(!reached.has(p.id))warn('unreachable',(truncated?'Not explored: ':'Unreachable passage: ')+p.title,p.id);
 for(const pid of traps)warn('conditional-trap','A reachable flag state leaves no available choice.',pid);
 if(truncated)warn('analysis-limit','State exploration capped; conditional reachability is incomplete.');
 else{
  const exit=new Set(terminal),work=[...terminal];
  for(let i=0;i<work.length;i++)for(const prev of reverse.get(work[i])||[])if(!exit.has(prev)){exit.add(prev);work.push(prev);}
  const trapped=new Set([...seen].filter(k=>!exit.has(k)).map(k=>statePassage.get(k)));
  for(const pid of trapped)if(!traps.has(pid))warn('loop-trap','A reachable state cannot reach an ending; review intentional loops.',pid);
  if(!endingReached.size)error('endings','No ending is reachable from the starting passage.');
 }
 return issues;
}
function readPackage(text){if(typeof text!=='string'||text.length>24_000_000)throw Error('Package exceeds 24 MB.');let d;try{d=JSON.parse(text);}catch{throw Error('Invalid JSON. Existing adventure was not changed.');}const issues=validate(d);if(issues.some(i=>i.level==='error'))throw Error(issues.filter(i=>i.level==='error').map(i=>i.message).join('\n'));return d;}
function storage(d,store,scope='reader'){
 const k='llw-adventure:'+scope+':'+d.id+':v'+d.version,ek='llw-adventure:'+scope+':'+d.id+':endings',ak='llw-adventure:'+scope+':audio';
 const get=(key,fallback)=>{try{return JSON.parse(store.getItem(key))??fallback;}catch{return fallback;}};
 const put=(key,v)=>{try{store.setItem(key,JSON.stringify(v));return true;}catch{return false;}};
 return {load(){const s=get(k,null);if(!obj(s)||!map(d).has(s.passage)||!obj(s.flags)||!Number.isInteger(s.history)||s.history<0||d.flags.some(f=>typeof s.flags[f]!=='boolean'))return null;return {passage:s.passage,flags:Object.fromEntries(d.flags.map(f=>[f,s.flags[f]])),history:s.history};},save:s=>put(k,s),endings(){const valid=new Set(d.passages.filter(p=>p.ending).map(p=>p.ending.id));return [...new Set(arr(get(ek,[])).filter(e=>valid.has(e)))];},discover(id){return put(ek,[...new Set([...this.endings(),id])]);},audio(){const a=get(ak,{});return {enabled:typeof a.enabled==='boolean'?a.enabled:true,volume:typeof a.volume==='number'&&Number.isFinite(a.volume)?Math.min(100,Math.max(0,a.volume)):30};},setAudio:a=>put(ak,a)};
}
const api={clone,map,initial,matches,available,narrative,advance,validate,readPackage,storage,idOK,safeSrc};
if(typeof module!=='undefined')module.exports=api;else root.AdventureEngine=api;
})(globalThis);
