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
const variation=(p,s)=>arr(p.variants).find(v=>matches(v.when,s.flags));
const narrative=(p,s)=>variation(p,s)?.text??p.text;
const narration=(p,s)=>{const v=variation(p,s);return v?v.narration||'':p.narration||'';};
const autoChoices=(p,s)=>available(p,s).filter(c=>!c.excludeFromBedtime&&(c.weight??1)>0);
const stateKey=(d,s)=>JSON.stringify([s.passage,...d.flags.map(f=>s.flags[f])]);
const BED_LIMIT=500, SURPRISE='surprise-me';
const preferences=d=>arr(d.listeningPreferences);
const preference=(d,id)=>preferences(d).find(p=>p?.id===id);
const destinationPreferences=d=>preferences(d).filter(p=>p?.category==='destination');
// Target only compatible terminal states; an unknown or journey-only preference never falls back to Surprise Me.
function compatible(d,id,endingId){if(id===SURPRISE)return true;const p=preference(d,id);return p?.category==='destination'&&arr(p.endings).includes(endingId);}
function targetGraph(d,graph,id=SURPRISE){
 if(id===SURPRISE)return graph;
 const distance=new Map(),endingIds=new Set(),pm=map(d);
 for(const [k,s] of graph.states){const e=pm.get(s.passage)?.ending;if(e&&compatible(d,id,e.id)){distance.set(k,0);endingIds.add(e.id);}}
 const work=[...distance.keys()];for(let i=0;i<work.length;i++)for(const prev of graph.reverse.get(work[i])||[])if(!distance.has(prev)){distance.set(prev,distance.get(work[i])+1);work.push(prev);}
 return {...graph,distance,endingIds};
}
function canFinish(d,s,graph,budget=BED_LIMIT-s.history){return graph.distance.has(stateKey(d,s))&&graph.distance.get(stateKey(d,s))<=budget;}
function autoCandidates(d,s,graph,budget=BED_LIMIT-s.history){return (graph.edges.get(stateKey(d,s))||[]).filter(c=>graph.distance.has(c.key)&&graph.distance.get(c.key)<budget);}

// Build a finite state graph with flag-sensitive edges; reverse BFS measures distance to an ending.
function autoGraph(d,start=initial(d),limit=20000){
 const pm=map(d),states=new Map(),edges=new Map(),reverse=new Map(),distance=new Map(),endingIds=new Set();
 const key=s=>stateKey(d,s),first=key(start),queue=[start];states.set(first,start);let truncated=false;
 for(let i=0;i<queue.length;i++){
  const s=queue[i],k=key(s),p=pm.get(s.passage),out=[];edges.set(k,out);
  if(p.ending){distance.set(k,0);endingIds.add(p.ending.id);continue;}
  for(const c of autoChoices(p,s)){const index=p.choices.indexOf(c),next=advance(d,s,index),nk=key(next);
   if(!states.has(nk)){if(states.size>=limit){truncated=true;continue;}states.set(nk,next);queue.push(next);}
   out.push({index,key:nk,weight:c.weight??1});if(!reverse.has(nk))reverse.set(nk,[]);reverse.get(nk).push(k);
  }
 }
 const work=[...distance.keys()];for(let i=0;i<work.length;i++)for(const prev of reverse.get(work[i])||[])if(!distance.has(prev)){distance.set(prev,distance.get(work[i])+1);work.push(prev);}
 // Kahn elimination: unremoved nodes indicate a cycle or a descendant of a cycle.
 const indegree=new Map([...states.keys()].map(k=>[k,0]));for(const out of edges.values())for(const e of out)indegree.set(e.key,indegree.get(e.key)+1);
 const zero=[...indegree].filter(([,n])=>n===0).map(([k])=>k);for(let i=0;i<zero.length;i++)for(const e of edges.get(zero[i])||[]){const n=indegree.get(e.key)-1;indegree.set(e.key,n);if(n===0)zero.push(e.key);}
 return {states,edges,reverse,distance,endingIds,truncated,cycle:zero.length<states.size};
}
function autoSelect(d,s,graph,rng=Math.random,budget=BED_LIMIT-s.history){
 const candidates=autoCandidates(d,s,graph,budget);
 if(!candidates.length)return null;
 const max=Math.max(...candidates.map(c=>c.weight)),total=candidates.reduce((a,c)=>a+c.weight/max,0);let n=Math.max(0,Math.min(1-Number.EPSILON,rng()))*total;
 for(const c of candidates){n-=c.weight/max;if(n<0)return c.index;}return candidates.at(-1).index;
}
function advance(d,s,index){
 const p=map(d).get(s.passage), c=p?.choices[index];
 if(!c||p.ending||!matches(c.when,s.flags)||!map(d).has(c.to))throw Error('Choice is unavailable.');
 const next={passage:c.to,flags:{...s.flags},history:s.history+1,...(typeof s.preference==='string'?{preference:s.preference}:{})};
 for(const e of arr(c.set))next.flags[e.flag]=e.value;
 return next;
}
const safeSrc=(s,type)=>typeof s==='string'&&s.length<=12_000_000&&(
 (type==='image'?/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/:/^data:audio\/(?:mpeg|mp3|wav|ogg|webm|mp4);base64,[A-Za-z0-9+/=]+$/).test(s)
 || /^https:\/\/[^\s]+$/i.test(s) || /^(?!\/|\.\.)(?:[\w.-]+\/)*[\w.-]+$/.test(s));
function validate(d,limit=20000,bedtime=false){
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
  ref(p.art,'image',pid,true);ref(p.audio,'audio',pid);ref(p.narration,'audio',pid);if(bedtime&&!p.narration)warn('narration','No base recording; browser speech is required in Bedtime Mode.',pid);
  if(!Array.isArray(p.choices)||p.choices.length>100||!Array.isArray(p.variants)||p.variants.length>100){error('passage','Choices and variants must be arrays.',pid);continue;}
  if(p.ending){if(!obj(p.ending)||!idOK(p.ending.id)||typeof p.ending.title!=='string'||!p.ending.title.trim())error('ending','Invalid ending definition.',pid);else{endings++;if(endingIds.has(p.ending.id))error('ending','Duplicate ending ID.',pid);endingIds.add(p.ending.id);}if(p.choices.length)error('ending','Endings cannot contain choices.',pid);}
  else if(!p.choices.length)error('dead-end','Non-ending passage has no choices.',pid);
  for(const c of p.choices){if(!obj(c)){error('choice','Malformed choice.',pid);continue;}if(typeof c.label!=='string'||!c.label.trim())error('choice','Choice label is missing.',pid);if(!ids.has(c.to))error('connection','Choice points to missing passage: '+c.to,pid);conditions(c.when,pid);conditions(c.set,pid,true);if(c.weight!==undefined&&(typeof c.weight!=='number'||!Number.isFinite(c.weight)||c.weight<0))error('bedtime-weight','Bedtime weight must be a finite nonnegative number.',pid);if(c.excludeFromBedtime!==undefined&&typeof c.excludeFromBedtime!=='boolean')error('bedtime-exclusion','Bedtime exclusion must be boolean.',pid);}
  for(const v of p.variants){if(!obj(v)||typeof v.text!=='string'){error('variant','Malformed narrative variant.',pid);continue;}conditions(v.when,pid);ref(v.narration,'audio',pid);if(bedtime&&!v.narration)warn('narration','Conditional text has no matching recording; browser speech is required.',pid);}
 }
 if(!endings)error('endings','No ending is defined.');
 const defs=preferences(d),prefIds=new Set(),journeyIds=new Set();
 if(d.listeningPreferences!==undefined&&(!Array.isArray(d.listeningPreferences)||defs.length>50))error('preference-format','Listening preferences must be an array of at most 50 entries.');
 for(const p of defs){
  if(!obj(p)||!idOK(p.id)||p.id===SURPRISE||prefIds.has(p.id)){error('preference-id','Listening preference IDs must be unique, valid, and not reserved for Surprise Me.');continue;}
  prefIds.add(p.id);
  if(typeof p.name!=='string'||!p.name.trim()||p.name.length>100||typeof p.description!=='string'||!p.description.trim()||p.description.length>500)error('preference-label','Provide a display name (1–100 characters) and description (1–500 characters).');
  if(!['destination','journey'].includes(p.category)){error('preference-category','Invalid preference category: '+p.id);continue;}
  if(p.category==='destination'){
   if(!Array.isArray(p.endings)||!p.endings.length||new Set(p.endings).size!==p.endings.length||p.endings.some(id=>!endingIds.has(id)))error('preference-ending','Destination '+p.id+' must reference one or more distinct existing endings.');
   if(p.incompatibleWith!==undefined&&(!Array.isArray(p.incompatibleWith)||p.incompatibleWith.length))error('preference-classification','Only journey classifications can declare incompatibilities.');
  }else{journeyIds.add(p.id);if(p.endings!==undefined&&(!Array.isArray(p.endings)||p.endings.length))error('preference-category','Journey classifications cannot specify destination endings.');}
 }
 for(const p of defs.filter(p=>p?.category==='journey'))if(p.incompatibleWith!==undefined&&(!Array.isArray(p.incompatibleWith)||new Set(p.incompatibleWith).size!==p.incompatibleWith.length||p.incompatibleWith.some(x=>x===p.id||!journeyIds.has(x))))error('preference-classification','Invalid incompatible journey classification for '+p.id+'.');
 for(const p of d.passages){
  if(!obj(p)||p.classifications===undefined)continue;
  if(!Array.isArray(p.classifications)||new Set(p.classifications).size!==p.classifications.length||p.classifications.some(id=>!journeyIds.has(id)))error('passage-classification','Passage refers to missing or invalid journey classifications.',p.id);
  else for(const id of p.classifications){const def=preference(d,id);if(arr(def?.incompatibleWith).some(x=>p.classifications.includes(x)))warn('journey-conflict','Conflicting journey classifications appear on the same passage.',p.id);}
 }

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
 const auto=autoGraph(d,initial(d),limit);
 if(auto.truncated)warn('bedtime-limit','Automated route analysis is incomplete.');
 if(auto.cycle)warn('bedtime-loop','Automated choices can form cycles; listening uses an ending-aware route and a '+BED_LIMIT+'-choice maximum.');
 if(!auto.distance.has(stateKey(d,initial(d)))||auto.distance.get(stateKey(d,initial(d)))>BED_LIMIT)warn('bedtime-trap','No verified ending within the listening choice limit.');
 const blocked=new Set([...auto.states].filter(([k])=>!auto.distance.has(k)).map(([,s])=>s.passage));
 for(const pid of blocked)warn('bedtime-trap','An automated flag state cannot reach a permitted ending; unsafe routes will be skipped.',pid);
 for(const p of d.passages.filter(p=>p.ending&&!auto.endingIds.has(p.ending.id)))warn('bedtime-ending','Ending is not reachable through automated choices.',p.id);
 const autoEndingDistance=new Map();for(const s of auto.states.values()){const id=pm.get(s.passage).ending?.id;if(id)autoEndingDistance.set(id,Math.min(autoEndingDistance.get(id)??Infinity,s.history));}
 for(const p of destinationPreferences(d)){
  const targeted=targetGraph(d,auto,p.id),start=initial(d);
  const possible=canFinish(d,start,targeted);
  if(!possible)warn('preference-unreachable',p.name+': no verified automated route within the listening limit.'+(auto.truncated?' Analysis was capped.':''));
  for(const id of p.endings){
   const ending=d.passages.find(x=>x.ending?.id===id);
   if(!endingReached.has(ending.id))warn('preference-conditional',p.name+': '+ending.ending.title+' is '+(truncated?'not verified (analysis capped)':'unreachable with current connections and flag conditions')+'.',ending.id);
   else if(!auto.endingIds.has(id))warn('preference-exclusion',p.name+': '+ending.ending.title+' is '+(auto.truncated?'not verified by automatic analysis':'blocked by automated exclusions or zero weights')+'.',ending.id);
   else if(autoEndingDistance.get(id)>BED_LIMIT)warn('preference-limit',p.name+': '+ending.ending.title+' exceeds the listening route limit.',ending.id);
  }
 }
 return issues;
}
function readPackage(text){if(typeof text!=='string'||text.length>24_000_000)throw Error('Package exceeds 24 MB.');let d;try{d=JSON.parse(text);}catch{throw Error('Invalid JSON. Existing adventure was not changed.');}const issues=validate(d);if(issues.some(i=>i.level==='error'))throw Error(issues.filter(i=>i.level==='error').map(i=>i.message).join('\n'));return d;}
function storage(d,store,scope='reader'){
 const k='llw-adventure:'+scope+':'+d.id+':v'+d.version,ek='llw-adventure:'+scope+':'+d.id+':endings',ak='llw-adventure:'+scope+':audio',ck=k+':completed';
 const get=(key,fallback)=>{try{return JSON.parse(store.getItem(key))??fallback;}catch{return fallback;}};
 const put=(key,v)=>{try{store.setItem(key,JSON.stringify(v));return true;}catch{return false;}};
 return {load(){const s=get(k,null);if(!obj(s)||!map(d).has(s.passage)||!obj(s.flags)||!Number.isInteger(s.history)||s.history<0||d.flags.some(f=>typeof s.flags[f]!=='boolean'))return null;return {passage:s.passage,flags:Object.fromEntries(d.flags.map(f=>[f,s.flags[f]])),history:s.history,...(s.finished===true?{finished:true}:{}),...((scope==='bedtime'||scope==='bedtime-preview')&&own(s,'preference')?{preference:typeof s.preference==='string'?s.preference:'invalid-saved-preference'}:{})};},save:s=>put(k,s),completed(){const n=get(ck,0);return Number.isInteger(n)&&n>=0?n:0;},finish(s,id){if(s.finished)return;s.finished=true;this.save(s);this.discover(id);put(ck,this.completed()+1);},endings(){const valid=new Set(d.passages.filter(p=>p.ending).map(p=>p.ending.id));return [...new Set(arr(get(ek,[])).filter(e=>valid.has(e)))];},discover(id){return put(ek,[...new Set([...this.endings(),id])]);},audio(){const a=get(ak,{});return {enabled:typeof a.enabled==='boolean'?a.enabled:true,...(scope==='bedtime'||scope==='bedtime-preview'||typeof a.narration==='number'?{narration:typeof a.narration==='number'&&Number.isFinite(a.narration)?Math.max(0,Math.min(100,a.narration)):80}:{}),volume:typeof a.volume==='number'&&Number.isFinite(a.volume)?Math.min(100,Math.max(0,a.volume)):30};},setAudio:a=>put(ak,a)};
}
const api={clone,map,initial,matches,available,narrative,narration,advance,autoChoices,autoGraph,autoSelect,autoCandidates,targetGraph,canFinish,compatible,preferences,preference,destinationPreferences,SURPRISE,stateKey,BED_LIMIT,validate,readPackage,storage,idOK,safeSrc};
if(typeof module!=='undefined')module.exports=api;else root.AdventureEngine=api;
})(globalThis);
