import assert from 'node:assert/strict';
import {ROOMS,Game,initialRoom,local,ready,book,has,valid,complete,reduce,SAVE,commands,canRead} from '../engine.mjs';
let checks=0;const check=(expr,msg)=>{assert.ok(expr,msg);checks++};
const store=new Map();const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const g=new Game(storage);
const go=(type,id,word)=>{const r=g.act({type,id,word});check(r.ok,r.message);check(valid(g.state),'state invariant');};
const reject=(type,id,word)=>{let prev=JSON.stringify(g.state);const r=g.act({type,id,word});check(!r.ok,'expected rejection');check(JSON.stringify(g.state)===prev,'reject unchanged');};
go('extract','gate','LOCKED');go('extract','statue','HEAVY');reject('extract','guard','SLEEPING');go('move');reject('forward');go('apply','counterweight','HEAVY');go('forward');check(book(g.state.rooms[0]).includes('LOCKED'),'local page retained');check(book(g.state.rooms[1]).length===0,'local page fresh');
go('extract','chime','RINGING');go('apply','bell','RINGING');reject('forward');go('extract','bell','MUFFLED');go('forward');
reject('cross');go('extract','buoy','FLOATING');go('apply','boat','FLOATING');reject('cross');go('extract','vessel','WATERTIGHT');go('apply','boat','WATERTIGHT');go('cross');check(g.state.rooms[2].side==='far','far bank');reject('extract','buoy','FLOATING');check(new Game(storage).state.rooms[2].side==='far','reload far bank');go('extract','boat','FLOATING');reject('cross');go('apply','boat','FLOATING');go('cross');check(new Game(storage).state.rooms[2].side==='near','reload near bank');go('cross');go('forward');
reject('read');go('extract','plaque','LEGIBLE');go('apply','manuscript','LEGIBLE');reject('read');go('extract','crystal','LUMINOUS');go('apply','lamp','LUMINOUS');go('read');check(complete(g.state),'complete');check(new Game(storage).state.rooms[3].read,'completion reload');check(g.undo().ok,'undo read');check(!complete(g.state),'undo completion');go('read');go('back');go('cross');check(complete(g.state),'completion survives reciprocal crossing');go('back');go('back');go('reset');check(!complete(g.state),'reset earlier invalidates completion');check(g.state.rooms[3].read,'later saved');reject('forward');check(g.undo().ok,'undo reset');check(complete(g.state),'undo restored');check(store.has(SAVE),'save key');
function actions(i,s){let result=[];for(const id of Object.keys(ROOMS[i].objects))for(const word of Object.keys(s.owners)){if(s.owners[word]===id)result.push({type:'extract',id,word});if(s.owners[word]===null)result.push({type:'apply',id,word});}if(i===0)result.push({type:'move'});if(i===2)result.push({type:'cross'},{type:'recall'});if(i===3)result.push({type:'read'});return result;}
for(let i=0;i<4;i++){
 const key=s=>JSON.stringify(s);let states=[initialRoom(i)],idx=new Map([[key(states[0]),0]]),rev=[[]],success=[],edges=0,rejections=0;for(let j=0;j<states.length;j++){
 let s=states[j];if(i===3?s.read&&canRead(s):ready(i,s))success.push(j);
 for(let a of actions(i,s)){let r=local(i,s,a);if(!r.ok){rejections++;continue;}check(Object.keys(r.state.owners).length===Object.keys(ROOMS[i].initial).length&&book(r.state).length<=2,'conservation');let k=key(r.state),n=idx.get(k);if(n===undefined){n=states.length;idx.set(k,n);states.push(r.state);rev.push([]);}rev[n].push(j);edges++;}if(states.length>100000)throw Error('bound exceeded');}
 let reach=new Set(success),q=[...success];for(let j=0;j<q.length;j++)for(let p of rev[q[j]])if(!reach.has(p)){reach.add(p);q.push(p);}
 console.log(ROOMS[i].id,JSON.stringify({states:states.length,acceptedEdges:edges,rejections,successStates:success.length,canReachSuccess:reach.size,requiresExplicitReset:states.length-reach.size,maxStates:100000}));check(reach.size===states.length,'every state can reach local success without reset');
}
console.log('Assertions:',checks,'PASS');
