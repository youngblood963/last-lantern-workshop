import {rewards} from '../pvp-progression.mjs';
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
 async function player(name,level,attack,wallet,reviewed=false){
  const registered=await call('/api/register',{login:name.toLowerCase(),password:'fixture-secret-123'});
  assert.equal(registered.status,200);
  const snapshot={version:38,stage:'mercy',mercyLocation:'town',player:{handle:name,level:reviewed?level:1,bolts:reviewed?wallet:0,flags:{rentedRoom:true,mercyDiscovered:true,solaceMenu:'town'},
   bankBolts:250,weapon:'Rusted Pipe',armor:'Worn Jacket',accessory:null}};
  const created=await call('/api/character',{snapshot},registered.cookie);
  assert.equal(created.status,201);
  const id=created.body.character.id;
  if(!reviewed){
   db.sql.prepare('UPDATE r127_authority SET wallet=?,bank=777,authority_ready=1 WHERE character_id=?').run(wallet,id);
   db.sql.prepare('INSERT INTO r127_pvp_profiles(character_id,level,hp,attack,defense,total_xp) VALUES(?,?,100,?,0,(SELECT total_xp FROM r127_progression WHERE level=?))').run(id,level,attack,level);
  }
  return {id,cookie:registered.cookie,snapshot:created.body.snapshot,
   attack:data=>call('/route127/devtest/api/pvp/attack',data,registered.cookie),
   history:()=>call('/route127/devtest/api/pvp/history',null,registered.cookie)};
 }
 return {db,env,call,player,advance:ms=>{now+=ms;},
  wallets:()=>db.sql.prepare('SELECT sum(wallet) AS wallet,sum(bank) AS bank FROM r127_authority').get()};
}

test('configured reward percentages use the actual victor and loser levels',()=>{
 assert.deepEqual([5,11,15,19,22,25].map(level=>rewardBasisPoints(15,level)),[250,500,1000,1250,1500,2000]);
 assert.deepEqual([5,11,15,19,22,25].map(level=>rewards(15,level).xp),[100,250,500,600,750,1000]);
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
  flags:{...b.snapshot.player.flags,v52Crime:{bounty:0,active:[]}},pack:[{name:'Forged equipment',qty:99}]};
 const stale={revision:0,requestId:crypto.randomUUID(),snapshot:{...b.snapshot,player:forgedPlayer}};
 assert.equal((await call('/api/save',stale,b.cookie)).status,200);
 assert.equal((await call('/api/save',{...stale,requestId:crypto.randomUUID()},b.cookie)).status,409);

 assert.equal((await b.history()).body.wallet,801);
 assert.equal((await b.history()).body.events[0].assault,300);
 const opponentPage=await call('/route127/devtest/api/pvp/opponents',null,a.cookie);
 assert.deepEqual(opponentPage.body,{characterId:a.id,opponents:[{id:b.id,name:'Scout',level:23}],next:null});
 advance(1000);
 const retaliation=await b.attack(request(a.id,{retaliates:original.requestId}));
 assert.equal(retaliation.status,201);
 assert.equal(retaliation.body.event.winner,a.id);
 assert.equal(retaliation.body.event.bolts,120);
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

test('reviewed saves, shared wallet bank transfer, lodging guard and assault payment',async t=>{
 const {db,env,call,player,advance,wallets}=setup(t);
 const a=await player('Ranger',5,0,1000,true);
 const b=await player('Scout',1,0,1000,true);
 const send=(who,action,data)=>call('/route127/devtest/api/pvp/'+action,data,who.cookie);
 assert.equal((await send(a,'enroll',{})).status,403);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:1});
 assert.equal((await send(b,'enroll',{})).status,409);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0});
 assert.equal((await send(a,'enroll',{})).status,201);
 assert.equal((await send(b,'enroll',{})).status,201);
 assert.equal((await send(a,'enroll',{})).status,200);
 const deposit={requestId:crypto.randomUUID(),action:'deposit',amount:900};
 const baseline=wallets();
 const [first,retry]=await Promise.all([send(b,'bank',deposit),send(b,'bank',deposit)]);
 assert.equal(first.status,200);
 assert.equal(retry.status,200);
 assert.equal(Number(first.body.replayed)+Number(retry.body.replayed),1);
 assert.deepEqual(await send(b,'bank',null).then(r=>r.body),{wallet:100,bank:1150,snapshot_revision:0,character_id:b.id,total_xp:0,outstanding:0,protected_until:null,gameplayBridge:false});
 assert.equal(wallets().wallet+wallets().bank,baseline.wallet+baseline.bank);
 assert.equal((await send(b,'bank',{...deposit,amount:1})).status,409);

 db.sql.prepare("INSERT INTO r127_pvp_lodging VALUES(?,'seaport',?)").run(b.id,Date.now()+60000);
 assert.equal((await a.attack(request(b.id))).status,409);
 advance(60000);
 const attack=await a.attack(request(b.id));
 assert.equal(attack.status,201);
 assert.equal(attack.body.event.bolts,5);
 assert.equal(attack.body.event.assault,20);
 assert.equal((await a.history()).body.outstanding,20);
 const fine={requestId:crypto.randomUUID()};
 assert.equal((await send(a,'fine',fine)).body.amount,20);
 assert.equal((await send(a,'fine',fine)).body.replayed,true);
 assert.equal((await send(a,'fine',{requestId:crypto.randomUUID()})).status,409);
 assert.equal((await a.history()).body.outstanding,0);
 const withdrawal={requestId:crypto.randomUUID(),action:'withdraw',amount:100};
 assert.equal((await send(b,'bank',withdrawal)).body.wallet,195);
 assert.equal((await send(b,'bank',withdrawal)).body.replayed,true);
 assert.equal(wallets().wallet+wallets().bank,baseline.wallet+baseline.bank-20);
 assert.equal((await a.history()).body.events[0].assault,20);
});

test('wanted exemption requires a reviewed, active server assault warrant',async t=>{
 const {db,env,call,player}=setup(t);
 const a=await player('Ranger',10,0,1000,true);
 const b=await player('Scout',9,0,1000,true);
 const c=await player('Hunter',10,0,1000,true);
 const d=await player('Rookie',10,0,1000,true);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0,[c.id]:0,[d.id]:0});
 for(const actor of [a,b,c,d]){
  const result=await call('/route127/devtest/api/pvp/enroll',{},actor.cookie);
  assert.equal(result.status,201);
 }
 const assault=await a.attack(request(b.id));
 assert.equal(assault.body.event.assault,108);
 db.sql.prepare('INSERT INTO r127_pvp_reviewed_warrants VALUES(?,?)').run(assault.body.event.event_id,Date.now()+60000);
 const hunt=await c.attack(request(a.id));
 assert.equal(hunt.status,201);
 assert.equal(hunt.body.event.assault,0);
 assert.equal((await call('/route127/devtest/api/pvp/fine',{requestId:crypto.randomUUID()},a.cookie)).status,200);
 assert.equal((await d.attack(request(a.id))).body.event.assault,120);
});

test('ordinary attacks block lodging for 72 hours regardless of retaliation',async t=>{
 const {env,call,player,advance}=setup(t);
 const a=await player('Ranger',5,0,6000,true);
 const b=await player('Scout',1,0,6000,true);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0});
 const send=(who,action,data)=>call('/route127/devtest/api/pvp/'+action,data,who.cookie);
 await Promise.all([send(a,'enroll',{}),send(b,'enroll',{})]);
 const room={requestId:crypto.randomUUID(),establishment:'solace'};
 const [first,retry]=await Promise.all([send(a,'room',room),send(a,'room',room)]);
 assert.equal(first.body.price,2000);
 assert.equal(retry.body.wallet,4000);
 assert.equal((await b.attack(request(a.id))).status,409);
 advance(86400000);
 const attack=await a.attack(request(b.id));
 assert.equal(attack.status,201);
 const denied=await send(a,'room',{requestId:crypto.randomUUID(),establishment:'seaport'});
 assert.equal(denied.status,409);
 assert.match(denied.body.error,/72h/);
 advance(3600000);
 assert.equal((await b.attack(request(a.id,{retaliates:attack.body.event.request_id}))).status,201);
 assert.equal((await send(b,'room',{requestId:crypto.randomUUID(),establishment:'solace'})).status,200);
 const revisit=await send(a,'room',{requestId:crypto.randomUUID(),establishment:'solace'});
 assert.equal(revisit.status,409);
 assert.match(revisit.body.error,/71h/);
 assert.equal((await send(a,'room',room)).status,409);
 assert.equal((await send(a,'bank',null)).body.protected_until,attack.body.event.created_at);
 advance(windowMs-3600000-1);
 const almost=await send(a,'room',{requestId:crypto.randomUUID(),establishment:'seaport'});
 assert.equal(almost.status,409);
 assert.match(almost.body.error,/1m/);
 advance(1);
 const purchased=await send(a,'room',{requestId:crypto.randomUUID(),establishment:'seaport'});
 assert.equal(purchased.body.price,3000);
});

test('bounty feed derives one public notice per durable offense or payment',async t=>{
 const {env,call,player}=setup(t);
 const a=await player('Ranger',5,0,1000,true);
 const b=await player('Scout',1,0,1000,true);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0});
 const path='/route127/devtest/api/pvp/';
 const send=(who,action,data)=>call(path+action,data,who.cookie);
 await Promise.all([send(a,'enroll',{}),send(b,'enroll',{})]);
 const original=request(b.id);
 await a.attack(original);
 await a.attack(original);
 const first=(await send(b,'bounty-feed',null)).body.notices;
 assert.equal(first.length,1);
 assert.deepEqual(Object.keys(first[0]).sort(),['amount','at','change','name','offense','outstanding']);
 assert.equal(first[0].name,'Ranger');
 assert.equal(first[0].change,'Bounty issued');
 assert.equal(first[0].outstanding,20);
 assert.equal((await send(b,'bounty-feed',{name:'Ranger',offense:'Theft'})).status,404);
 const fine={requestId:crypto.randomUUID()};
 await send(a,'fine',fine);
 await send(a,'fine',fine);
 const settled=(await send(b,'bounty-feed',null)).body.notices;
 assert.equal(settled.length,2);
 assert.deepEqual(new Set(settled.map(row=>row.offense)),new Set(['Assault','Bounty paid']));
 assert.ok(settled.every(row=>row.outstanding===0));
});

test('trusted ordinary progression saves preserve PvP losses and publish self-reported crime once',async t=>{
 const {env,call,player,db}=setup(t);
 const a=await player('Ranger',5,0,1000,true);
 const b=await player('Scout',1,0,1000,true);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0});
 env.R127_DEVTEST_GAMEPLAY_BRIDGE='true';
 const send=(who,action,data)=>call('/route127/devtest/api/pvp/'+action,data,who.cookie);
 await Promise.all([send(a,'enroll',{}),send(b,'enroll',{})]);
 const save={revision:0,requestId:crypto.randomUUID(),snapshot:{...a.snapshot,pvpCarried:1100,
  player:{...a.snapshot.player,bolts:1100,bankBolts:9000,level:6,maxHp:220,flags:{
   ...a.snapshot.player.flags,pvpEquipmentReport:{attack:25,defense:2},
   v52Crime:{bounty:60,history:[{type:'Theft',day:2,amount:60,victim:'private',location:'private'}]}
  }}}};
 const submit=()=>call('/api/save',save,a.cookie);
 assert.equal((await submit()).status,200);
 assert.equal((await submit()).body.replayed,true);
 assert.equal((await send(a,'bank',null)).body.wallet,1100);
 assert.equal((await send(a,'bank',null)).body.bank,250);
 assert.equal((await send(a,'bounty-feed',null)).body.notices.filter(x=>x.offense==='Theft').length,1);
 const original=request(b.id);
 const hit=await a.attack(original);
 assert.equal(hit.body.event.offense,'Murder');
 assert.equal(hit.body.event.assault,50);
 assert.equal(hit.body.event.lethal,1);
 assert.equal((await a.attack(original)).body.replayed,true);
 const injured=await send(b,'bank?rescue=0',null);
 const {event_id}=injured.body.rescue;
 assert.equal(db.sql.prepare('SELECT count(*) AS n FROM r127_pvp_rescues').get().n,1);
 assert.equal((await send(b,'bank?rescue='+event_id,null)).body.rescue,null);
 const stale={revision:0,requestId:crypto.randomUUID(),snapshot:{...b.snapshot,pvpCarried:1020}};
 assert.equal((await call('/api/save',stale,b.cookie)).status,200);
 assert.equal((await send(b,'bank',null)).body.wallet,injured.body.wallet+20);
 assert.equal((await call('/api/save',{...stale,requestId:crypto.randomUUID()},b.cookie)).status,409);
 env.R127_DEVTEST_PVP='false';
 assert.equal((await call('/api/pvp-config',null,b.cookie)).body.enabled,false);
 const after=await call('/api/save',{...stale,revision:1,requestId:crypto.randomUUID(),snapshot:{...stale.snapshot,pvpCarried:2000}},b.cookie);
 assert.equal(after.status,200);
 env.R127_DEVTEST_PVP='true';
 assert.equal((await send(b,'bank',null)).body.wallet,injured.body.wallet+20);
});

test('settlement encounter requires current shared saved location, with replay after leaving',async t=>{
 const {db,player}=setup(t);
 const a=await player('Ranger',5,20,1000);
 const b=await player('Scout',1,5,1000);
 const location=(actor,node,stage)=>{
  const snapshot={...actor.snapshot,stage,player:{...actor.snapshot.player,flags:{...actor.snapshot.player.flags,
   lanternTravel:{nodeId:node,solaceAdmitted:true}
  }}};
  db.sql.prepare('UPDATE r127_snapshots SET payload=? WHERE character_id=?').run(JSON.stringify(snapshot),actor.id);
 };
 const sameRequest=request(b.id);
 location(b,'seaport','seaport');
 assert.equal((await a.attack(sameRequest)).status,409);
 location(a,'seaport','seaport');
 assert.equal((await a.attack(sameRequest)).status,201);
 location(a,'factory','eastEnd');
 assert.equal((await a.attack(sameRequest)).body.replayed,true);
 assert.equal((await b.attack(request(a.id,{retaliates:sameRequest.requestId}))).status,409);
 location(a,'seaport','seaport');
 assert.equal((await b.attack(request(a.id,{retaliates:sameRequest.requestId}))).status,201);
});

test('atomic XP transfer is independent of Bolts and survives ordinary cloud saves',async t=>{
 const {db,env,call,player}=setup(t);
 const a=await player('Ranger',3,0,1000,true);
 const b=await player('Scout',3,0,0,true);
 env.R127_DEVTEST_PVP_BASELINES=JSON.stringify({[a.id]:0,[b.id]:0});
 env.R127_DEVTEST_GAMEPLAY_BRIDGE='true';
 const send=(who,path,data)=>call('/route127/devtest/api/pvp/'+path,data,who.cookie);
 await Promise.all([send(a,'enroll',{}),send(b,'enroll',{})]);
 const save=(who,revision,xp,level,anchor)=>call('/api/save',{revision,requestId:crypto.randomUUID(),snapshot:{
  ...who.snapshot,pvpCarried:who.snapshot.player.bolts,pvpXp:anchor,
  player:{...who.snapshot.player,xp,level,flags:{...who.snapshot.player.flags,pvpEquipmentReport:{attack:who===a?25:5,defense:0,level:3}}}
 }},who.cookie);
 assert.equal((await save(a,0,220,3,470)).status,200);
 const original=request(b.id);
 db.sql.exec(`CREATE TRIGGER reject_xp BEFORE UPDATE OF total_xp ON r127_pvp_profiles
 BEGIN SELECT RAISE(ABORT,'simulated XP write failure'); END;`);
 assert.equal((await a.attack(original)).status,503);
 assert.equal((await send(a,'bank',null)).body.total_xp,470);
 assert.equal((await send(b,'bank',null)).body.total_xp,250);
 assert.equal((await a.history()).body.events.length,0);
 db.sql.exec('DROP TRIGGER reject_xp');
 const duel=await a.attack(original);
 assert.equal(duel.status,201);
 assert.equal(duel.body.event.bolts,0);
 assert.equal(duel.body.event.xp_transferred,12);
 assert.deepEqual([duel.body.event.winner_level_before,duel.body.event.winner_level_after],[3,4]);
 assert.deepEqual([duel.body.event.loser_level_before,duel.body.event.loser_level_after],[3,2]);
 assert.equal((await a.attack(original)).body.replayed,true);
 assert.equal((await send(a,'bank',null)).body.total_xp,482);
 const scout=(await send(b,'bank',null)).body;
 assert.equal(scout.total_xp,238);
 assert.equal(scout.bank,250);
 assert.equal((await save(b,0,10,3,260)).status,200);
 assert.equal((await send(b,'bank',null)).body.total_xp,248);
 assert.equal((await save(b,0,10,3,260)).status,409);
 assert.equal(db.sql.prepare('SELECT sum(total_xp) AS total FROM r127_pvp_profiles').get().total,730);
});

test('PLAYTEST enrolls an existing cloud save; the combat switch preserves settlement reads',async t=>{
 const {db,env,call,player}=setup(t);
 const a=await player('Ranger',5,0,14000,true);
 const b=await player('Scout',1,0,11000,true);
 b.snapshot.player.flags.r6AnchorRoomOwned=true;
 db.sql.prepare('UPDATE r127_snapshots SET payload=? WHERE character_id=?').run(JSON.stringify(b.snapshot),b.id);
 const host='https://lastlanternworkshop.com',entry=host+'/route127/playtest/';
 const pvp=(actor,path,data,ref=entry)=>call('/route127/devtest/api/pvp/'+path,data,actor.cookie,ref,host);
 const publicSave=(actor)=>call('/route127/devtest/api/save',null,actor.cookie,entry,host);
 env.WO61_DIRECT_DEVTEST='true';
 const original=await publicSave(a);
 assert.equal(original.status,200);
 assert.equal((await pvp(a,'bank',null)).status,404);
 env.R127_PLAYTEST_PVP_LEDGER='true';
 env.R127_PLAYTEST_PVP='true';
 for(const actor of [a,b]){
  const r=await pvp(actor,'enroll',{revision:0,equipment:{attack:actor===a?20:5,defense:2}});
  assert.equal(r.status,201);
 }
 assert.deepEqual((await publicSave(a)).body,original.body);
 assert.equal((await pvp(a,'bank',null)).body.wallet,14000);
 assert.equal((await pvp(b,'bank',null)).body.bank,250);
 assert.equal((await pvp(a,'bank',null,host+'/route127/devtest/')).status,404);
 assert.equal((await pvp(a,'attack',request(b.id))).status,201);
 const settled=(await pvp(b,'bank',null)).body;
 assert.equal(settled.bank,250);
 assert.ok(settled.wallet<11000);
 env.R127_PLAYTEST_PVP='false';
 assert.equal((await pvp(a,'attack',request(b.id))).status,503);
 assert.equal((await pvp(b,'bank',null)).body.wallet,settled.wallet);
 assert.equal((await pvp(b,'history',null)).body.events.length,1);
 const room=await pvp(b,'room',{requestId:crypto.randomUUID(),establishment:'seaport'});
 assert.equal(room.status,200);
 assert.equal(room.body.price,0);
 assert.equal(room.body.wallet,settled.wallet);
});

test('PLAYTEST imports bank period and credits offline interest exactly once',async t=>{
 const {db,env,call,player}=setup(t);
 const a=await player('Ranger',5,0,14000,true);
 const host='https://lastlanternworkshop.com',entry=host+'/route127/playtest/';
 env.WO61_DIRECT_DEVTEST=env.R127_PLAYTEST_PVP_LEDGER=env.R127_PLAYTEST_PVP='true';
 const today=Math.floor(Date.now()/86400000)*86400000;
 a.snapshot.devBankLedger={interest:10,basis:200,rate:100,nextRate:150,periodStart:today-2*86400000};
 db.sql.prepare('UPDATE r127_snapshots SET payload=? WHERE character_id=?').run(JSON.stringify(a.snapshot),a.id);
 const send=(path,data)=>call('/route127/devtest/api/pvp/'+path,data,a.cookie,entry,host);
 assert.equal((await send('enroll',{revision:0})).status,201);
 const [first,retry]=await Promise.all([send('bank',null),send('bank',null)]);
 assert.equal(first.body.bank,255);
 assert.equal(retry.body.bank,255);
 assert.equal(first.body.bank_period.interest,15);
 const withdraw={requestId:crypto.randomUUID(),action:'withdraw',amount:25};
 assert.equal((await send('bank',withdraw)).body.bank,230);
 assert.equal((await send('bank',withdraw)).body.replayed,true);
 const after=(await send('bank',null)).body;
 assert.equal(after.bank_period.interest,0);
 assert.equal(after.bank_period.basis,230);
});

test('PLAYTEST settles elapsed bank periods before saving an assignment rate change',async t=>{
 const {db,env,call,player,advance}=setup(t);
 const a=await player('BankStaff',5,0,14000,true);
 const host='https://lastlanternworkshop.com',entry=host+'/route127/playtest/';
 env.WO61_DIRECT_DEVTEST=env.R127_PLAYTEST_PVP_LEDGER=env.R127_PLAYTEST_PVP='true';
 const today=Math.floor(Date.now()/86400000)*86400000;
 a.snapshot.devBankLedger={interest:0,basis:250,rate:100,nextRate:150,periodStart:today-2*86400000};
 db.sql.prepare('UPDATE r127_snapshots SET payload=? WHERE character_id=?').run(JSON.stringify(a.snapshot),a.id);
 const send=(path,data)=>call('/route127/devtest/api/'+path,data,a.cookie,entry,host);
 assert.equal((await send('pvp/enroll',{revision:0})).status,201);
 a.snapshot.pvpCarried=14000;
 a.snapshot.player.flags.pvpBankRate=300;
 const save={requestId:crypto.randomUUID(),revision:0,snapshot:a.snapshot};
 assert.equal((await send('save',save)).status,200);
 assert.equal((await send('save',save)).body.replayed,true);
 const stale={...save,requestId:crypto.randomUUID(),snapshot:structuredClone(a.snapshot)};
 stale.snapshot.player.flags.pvpBankRate=100;
 assert.equal((await send('save',stale)).status,409);
 const current=(await send('pvp/bank',null)).body;
 assert.equal(current.bank,255);
 assert.deepEqual(current.bank_period,{interest:5,basis:250,rate:150,next_rate:300,period_start:today});
 advance(86400000);
 const next=(await send('pvp/bank',null)).body;
 assert.equal(next.bank,258);
 assert.equal(next.bank_period.rate,300);
});
