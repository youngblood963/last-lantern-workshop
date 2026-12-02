import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
import {rewardBasisPoints} from '../pvp.mjs';
import {database} from './d1-local.mjs';

const origin='https://dev.route127.test';
const windowMs=72*60*60*1000;
const request=(target,extra={})=>({requestId:crypto.randomUUID(),target,...extra});
function setup(t){
 const db=database();
 t.after(()=>db.sql.close());
 const env={ENVIRONMENT:'development',DEV_BACKUP_ENABLED:'true',AUTH_PEPPER:'fixture'.repeat(8),
  R127_DEVTEST_PVP:'true',R127_DEVTEST_PVP_ORIGIN:origin,DB:db};
 let now=Date.now();
 t.mock.method(Date,'now',()=>now);
 async function call(path,data,cookie='',referer=origin+'/route127/devtest/',host=origin){
  const reply=await worker.fetch(new Request(host+path,{
   method:data?'POST':'GET',
   headers:{Referer:referer,Cookie:cookie,...(data?{Origin:host,'Content-Type':'application/json'}:{})},
   body:data?JSON.stringify(data):undefined
  }),env);
  return {status:reply.status,body:await reply.json(),cookie:reply.headers.get('Set-Cookie')?.split(';')[0]};
 }
 async function player(name,level,attack,wallet){
  const registered=await call('/api/register',{login:name.toLowerCase(),password:'fixture-secret-123'});
  assert.equal(registered.status,200);
  const snapshot={version:38,stage:'mercy',player:{handle:name,level:1,bolts:0,flags:{}}};
  const created=await call('/api/character',{snapshot},registered.cookie);
  assert.equal(created.status,201);
  const id=created.body.character.id;
  db.sql.prepare('UPDATE r127_authority SET wallet=?,bank=777,authority_ready=1 WHERE character_id=?').run(wallet,id);
  db.sql.prepare('INSERT INTO r127_pvp_profiles VALUES(?,?,100,?,0)').run(id,level,attack);
  return {id,cookie:registered.cookie,snapshot:created.body.snapshot,
   attack:data=>call('/route127/devtest/api/pvp/attack',data,registered.cookie),
   history:()=>call('/route127/devtest/api/pvp/history',null,registered.cookie)};
 }
 return {db,env,call,player,advance:ms=>{now+=ms;},
  wallets:()=>db.sql.prepare('SELECT sum(wallet) AS wallet,sum(bank) AS bank FROM r127_authority').get()};
}

test('configured reward percentages use the actual victor and loser levels',()=>{
 assert.deepEqual([5,11,15,19,22,25].map(level=>rewardBasisPoints(15,level)),[250,500,1000,1250,1500,2000]);
});

test('atomic initial attack, retries, offline history, one retaliation and cooldown',async t=>{
 const {player,call,advance,wallets}=setup(t);
 const a=await player('Ranger',15,25,2000);
 const b=await player('Scout',25,5,1001);
 const original=request(b.id);
 assert.equal((await a.attack({...original,winner:a.id,bolts:9000})).status,400);
 const before=wallets();
 const [first,retry]=await Promise.all([a.attack(original),a.attack(original)]);
 assert.deepEqual([first.status,retry.status].sort(),[200,201]);
 assert.equal(first.body.event.bolts,200);
 assert.equal(first.body.event.winner,a.id);
 assert.equal(first.body.event.assault,300);
 assert.equal((await b.history()).body.events[0].can_retaliate,1);
 assert.deepEqual(wallets(),before);
 assert.equal((await b.attack(request(a.id))).status,409);
 const forgedPlayer={...b.snapshot.player,bolts:900000,level:999,attack:900000,defense:900000,
  flags:{v52Crime:{bounty:0,active:[]}},pack:[{name:'Forged equipment',qty:99}]};
 const stale={revision:0,requestId:crypto.randomUUID(),snapshot:{...b.snapshot,player:forgedPlayer}};
 assert.equal((await call('/api/save',stale,b.cookie)).status,200);
 assert.equal((await call('/api/save',{...stale,requestId:crypto.randomUUID()},b.cookie)).status,409);
 assert.equal((await b.history()).body.wallet,801);
 assert.equal((await b.history()).body.events[0].assault,300);
 const opponentPage=await call('/route127/devtest/api/pvp/opponents',null,a.cookie);
 assert.deepEqual(opponentPage.body,{characterId:a.id,opponents:[{id:b.id,name:'Scout',level:25}],next:null});
 advance(1000);
 const retaliation=await b.attack(request(a.id,{retaliates:original.requestId}));
 assert.equal(retaliation.status,201);
 assert.equal(retaliation.body.event.winner,a.id);
 assert.equal(retaliation.body.event.bolts,160);
 assert.equal(retaliation.body.event.assault,0);
 const history=await b.history();
 assert.equal(history.body.events[0].can_retaliate,0);
 const older=await call('/route127/devtest/api/pvp/history?before='+history.body.events[0].event_id,null,b.cookie);
 assert.equal(older.body.events.length,1);
 assert.equal(older.body.events[0].request_id,original.requestId);
 assert.equal(older.body.events[0].can_retaliate,0);
 assert.equal((await b.attack(request(a.id,{retaliates:original.requestId}))).status,409);
 assert.equal((await a.attack(request(b.id,{retaliates:retaliation.body.event.request_id}))).status,409);
 advance(windowMs-1);
 assert.equal((await a.attack(request(b.id))).status,409);
 advance(1);
 assert.equal((await a.attack(request(b.id))).status,201);
 assert.deepEqual(wallets(),before);
});

test('pair serialization, zero wallet, expired retaliation and atomic credit failure',async t=>{
 const {db,player,advance,wallets}=setup(t);
 const a=await player('Ranger',5,5,0);
 const b=await player('Scout',15,25,1000);
 const requests=await Promise.all([a.attack(request(b.id)),a.attack(request(b.id))]);
 assert.deepEqual(requests.map(x=>x.status).sort(),[201,409]);
 const result=requests.find(x=>x.status===201).body.event;
 assert.equal(result.winner,b.id);
 assert.equal(result.bolts,0);
 advance(windowMs);
 assert.equal((await b.attack(request(a.id,{retaliates:result.request_id}))).status,409);
 assert.equal((await a.attack(request(b.id))).status,409);
 advance(windowMs);
 db.sql.prepare('UPDATE r127_authority SET wallet=1000 WHERE character_id=?').run(a.id);
 db.sql.prepare('UPDATE r127_authority SET wallet=9007199254740991 WHERE character_id=?').run(b.id);
 const original=request(b.id);
 assert.equal((await a.attack(original)).status,503);
 assert.equal((await a.history()).body.wallet,1000);
 assert.equal((await a.history()).body.events.length,1);
 db.sql.prepare('UPDATE r127_authority SET wallet=1000 WHERE character_id=?').run(b.id);
 const before=wallets();
 assert.equal((await a.attack(original)).body.event.bolts,25);
 assert.deepEqual(wallets(),before);
});

test('disabled and public paths fail closed, and authentication is required',async t=>{
 const {env,call,player}=setup(t);
 const a=await player('Ranger',15,25,100);
 assert.equal((await call('/route127/devtest/api/pvp/history',null)).status,401);
 assert.equal((await call('/api/pvp/history',null,a.cookie)).status,404);
 assert.equal((await call('/route127/devtest/api/pvp/history',null,a.cookie,origin+'/route127/playtest/')).status,404);
 env.R127_DEVTEST_PVP_ORIGIN='https://lastlanternworkshop.com';
 assert.equal((await call('/route127/devtest/api/pvp/history',null,a.cookie,'https://lastlanternworkshop.com/route127/devtest/',env.R127_DEVTEST_PVP_ORIGIN)).status,404);
 env.R127_DEVTEST_PVP_ORIGIN=origin;
 env.R127_DEVTEST_PVP='false';
 assert.equal((await a.history()).status,404);
});
