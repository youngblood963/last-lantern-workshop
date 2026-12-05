import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../../../tools/neon-cloud/worker.mjs';
import {bindingKey,archiveKey,cloudSaves,parseRecovery,recoveryLink} from '../cloud-save.mjs';
import {digest,saveEndpoint,validateCloudState} from '../cloud-state.mjs';
import {fresh} from '../state.mjs';

const origin='https://lastlanternworkshop.com';
const home=origin+'/neon-in-the-snow/devtest/';
function fixture(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec(readFileSync(new URL('../../../tools/neon-cloud/migrations/0001_saves.sql',import.meta.url),'utf8'));
 const limit={async limit(){return {success:true};}};
 const env={NEON_REQUESTS:limit,NEON_CREATES:limit,NEON_SAVES:{prepare(sql){
  return {bind(...values){return {async first(){return db.prepare(sql).get(...values);}};}};
 }}};
 return {db,fetch:(path,init)=>worker.fetch(new Request(origin+path,init),env)};
}
function device(fetcher,state=null){
 const store=new Map();
 let local=state;
 const timers=new Map();
 let serial=0;
 const labels=[];
 const storage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)};
 const game=()=>cloudSaves({
  storage,fetcher,localState:()=>local,status:label=>labels.push(label),
  replaceLocal:(next,{expectedLocal})=>{assert.equal(JSON.stringify(local),expectedLocal);local=next;},
  schedule(fn){timers.set(++serial,fn);return serial;},
  cancel(id){timers.delete(id);}
 });
 return {game,store,labels,get:()=>local,set:value=>{local=value;},timers};
}
const mall=()=>({
 ...fresh(),day:4,location:'food',cash:1234,points:85,portal:true,
 inventory:[{id:'basic-tool-kit',quantity:2}],projects:{'food-paint':'cream'},
 restoration:{food:'cleaned'},salvaged:{'101':true},
 phase:{...fresh().phase,minute:785,rooms:{food:{done:{bulb:true},installed:{heater:1}}},
  workers:{Frank:{name:'Frank',room:'food',job:{key:'repair',room:'food'}}},
  accomplished:{'food:cleaned':true},events:[{day:3,message:'Repaired the lights.'}]}
});
test('optional activation, round-trip on a second device, and stale-revision conflict',async t=>{
 const api=fixture(t),first=device(api.fetch,mall()),a=first.game();
 assert.equal(api.db.prepare('SELECT count(*) AS count FROM neon_devtest_saves').get().count,0);
 const credential=await a.enable();
 assert.match(credential,/^[a-f0-9]{64}$/);
 const link=recoveryLink(credential,home);
 assert.equal(parseRecovery(link,home),credential);
 assert.equal(new URL(link).search,'');
 assert.throws(()=>parseRecovery(link.replace('lastlanternworkshop.com','example.com'),home));
 const row=api.db.prepare('SELECT * FROM neon_devtest_saves').get();
 assert.equal(row.recovery_digest,await digest('llw.neon.devtest.v1:'+credential));
 assert.ok(!JSON.stringify(row).includes(credential));
 const second=device(api.fetch, {...fresh(),cash:54}),b=second.game();
 const remote=await b.preview(parseRecovery(link,home));
 assert.equal(second.get().cash,54,'preview does not overwrite');
 await b.restore(remote,JSON.stringify(second.get()));
 assert.deepEqual(second.get(),first.get());
 first.set({...first.get(),points:95});
 await a.enable();
 second.set({...second.get(),points:104,location:'storage'});
 await assert.rejects(b.enable(),/Compare/);
 assert.equal(b.conflict().state.points,95);
 assert.equal(second.get().points,104);
 assert.equal((await a.preview(credential)).state.points,95);
 assert.equal(await b.keepLocal(JSON.stringify(second.get())),true);
 assert.deepEqual((await a.preview(credential)).state,second.get());
});
test('offline edits continue, retries converge, malformed state never replaces local',async t=>{
 const api=fixture(t);
 let offline=false,loseResponse=false,requests=0;
 const phone=device(async(...args)=>{
  requests++;
  if(offline)throw Error('offline');
  const response=await api.fetch(...args);
  if(loseResponse){loseResponse=false;throw Error('lost response');}
  return response;
 },mall());
 const client=phone.game(),credential=await client.enable();
 const noChange=requests;
 await client.enable();
 assert.equal(requests,noChange);
 offline=true;
 phone.set({...phone.get(),points:99});
 client.localSaved();
 assert.equal(phone.get().points,99);
 assert.equal(phone.timers.size,1);
 await assert.rejects(client.enable(),/unavailable/);
 offline=false;
 loseResponse=true;
 await assert.rejects(client.enable(),/unavailable/);
 await client.enable();
 assert.equal((await client.preview(credential)).state.points,99);
 assert.equal(api.db.prepare('SELECT revision FROM neon_devtest_saves').get().revision,2);
 await assert.rejects(client.preview('a'.repeat(64)),/No cloud save/);
 assert.throws(()=>validateCloudState({...mall(),phase:[]}),/Invalid mall save/);
 assert.throws(()=>validateCloudState({...mall(),inventory:JSON.parse('[{"__proto__":{}}]')}),/Invalid mall save/);
 const before=phone.store.get(bindingKey);
 const candidate=await client.preview(credential);
 phone.set({...phone.get(),points:100});
 await assert.rejects(client.restore(candidate,JSON.stringify(candidate.state)));
 assert.equal(phone.store.get(bindingKey),before,'failed overwrite restores the old binding');
 assert.equal(phone.get().points,100);
});
test('starting a new campaign archives the linked cloud save and prevents its automatic overwrite',async t=>{
 const api=fixture(t),phone=device(api.fetch,mall()),client=phone.game();
 const oldCredential=await client.enable();
 const oldState=await client.preview(oldCredential);
 const oldRevision=oldState.revision;
 await client.prepareNewCampaign();
 assert.equal(client.credential(),undefined);
 assert.equal(client.archives().length,1);
 assert.equal(client.archives()[0].credential,oldCredential);
 phone.set({...fresh(),setupActive:true,startingCashEligible:true});
 client.localSaved();
 assert.equal(phone.timers.size,0,'the new campaign does not queue a write to the previous cloud save');
 assert.equal((await client.preview(oldCredential)).revision,oldRevision);
 assert.deepEqual((await client.preview(oldCredential)).state,oldState.state);
 const newCredential=await client.enable();
 assert.notEqual(newCredential,oldCredential);
 assert.equal(client.archives().length,1,'the old recovery path remains available after enabling a new cloud save');
});
test('API scope, authentication, revision validation, and atomic competing writes',async t=>{
 const api=fixture(t),credential='c'.repeat(64);
 const auth={Authorization:'Bearer '+credential,'Content-Type':'application/json'};
 const put=(revision,state)=>api.fetch(saveEndpoint,{method:'PUT',headers:auth,body:JSON.stringify({revision,state})});
 assert.equal((await api.fetch('/route127/devtest/api/save',{headers:auth})).status,404);
 assert.equal((await api.fetch(saveEndpoint)).status,401);
 assert.equal((await api.fetch(saveEndpoint,{headers:{...auth,Origin:'https://other.example'}})).status,403);
 assert.equal((await put(0,null)).status,400);
 assert.equal((await put(0,mall())).status,201);
 const pair=await Promise.all([put(1,{...mall(),points:91}),put(1,{...mall(),points:92})]);
 assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
 const response=await api.fetch(saveEndpoint,{headers:auth});
 assert.match(response.headers.get('Cache-Control'),/no-store/);
 assert.equal((await response.json()).revision,2);
});
