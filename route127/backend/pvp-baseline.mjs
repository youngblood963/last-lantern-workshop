import {progression,savedExperience} from './pvp-progression.mjs';

// Supported authored equipment for reviewed DEVTEST snapshots. Unknown items
// fail closed until their shared catalog and modifiers are available server-side.
const WEAPONS=new Map([['Rusted Pipe',[5,10]],['Claw Hammer',[7,13]],['Reinforced Pipe',[7,12]],['Tire Iron',[13,20]]]);
const ARMOR=new Map([['Worn Jacket',2],['Reinforced Jacket',4],['Padded Jacket',4],['Reinforced Work Vest',5]]);
const ACCESSORIES=new Map([[null,[0,0]],['Worn Leather Wristband',[0,1]],['Lucky Bottle Cap',[1,0]],['Scavenger\'s Charm',[1,1]]]);
const REQUEST_ID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const BASELINE_BOLT_CAP=10000;
const LODGING_LOCK_MS=72*60*60*1000;

export function baselineProfile(snapshot){
 const p=snapshot.player;
 const level=p.level;
 const weapon=WEAPONS.get(p.weapon);
 const armor=ARMOR.get(p.armor);
 const accessory=ACCESSORIES.get(p.accessory??null);
 if(!weapon||armor===undefined||!accessory||!Number.isInteger(level)||level<1||level>50)return null;
 const equipped=[p.weapon,p.armor,p.accessory].filter(Boolean);
 if(equipped.some(name=>p.flags.equipmentMods?.[name]||p.flags.r127EquipmentUpgrades?.[name]))return null;
 if(![p.bolts,p.bankBolts].every(value=>Number.isSafeInteger(value)&&value>=0&&value<=BASELINE_BOLT_CAP))return null;
 const hp=progression[level-1].hp;
 return {level,hp,attack:Math.floor((weapon[0]+weapon[1])/2)+accessory[0],defense:armor+accessory[1],wallet:p.bolts,bank:p.bankBolts};
}

// Isolated cohort only. The ordinary save is a client-authenticated report,
 // so bound the impact of a single report and never infer banking from it.
export function gameplayProfile(snapshot,previous){
 const p=snapshot.player;
 const number=(value,fallback,min,max)=>Number.isSafeInteger(value)?Math.max(min,Math.min(max,value)):fallback;
 const level=number(p.level,previous.level,1,50);
 const supported=baselineProfile({...snapshot,player:{...p,bolts:0,bankBolts:0}});
 const stats=p.flags.pvpEquipmentReport;
 const hp=number(p.maxHp,supported?.hp||previous.hp,1,4000);
 const attack=number(stats?.attack,supported?.attack||previous.attack,1,250);
 const defense=number(stats?.defense,supported?.defense??previous.defense,0,150);
 return {level,hp,attack,defense,equipmentLevel:number(stats?.level,1,1,50),wanted:number(p.flags.v52Crime?.bounty,0,0,100000)};
}
const BANK_DAY_MS=86400000;
function bankRate(value){return Number.isInteger(value)&&value>=100&&value<=300&&value%50===0?value:100;}
function openingBankPeriod(snapshot,balance,now){
 const ledger=snapshot.devBankLedger;
 const today=Math.floor(now/BANK_DAY_MS)*BANK_DAY_MS;
 const valid=ledger&&Number.isSafeInteger(ledger.interest)&&ledger.interest>=0&&ledger.interest<=balance&&
  Number.isInteger(ledger.basis)&&ledger.basis>=0&&ledger.basis<=5000&&
  Number.isSafeInteger(ledger.periodStart)&&ledger.periodStart>=0&&ledger.periodStart<=today&&ledger.periodStart%BANK_DAY_MS===0;
 return valid?[ledger.interest,Math.min(ledger.basis,balance-ledger.interest),bankRate(ledger.rate),bankRate(ledger.nextRate),ledger.periodStart]:
  [0,0,100,100,today];
}
// A save must settle elapsed periods at their existing rate before a new
// staffing rate takes effect. The save receipt gates both writes.
export function advanceBankPeriods(db,characterId,now,receipt=[]){
 const today=Math.floor(now/BANK_DAY_MS)*BANK_DAY_MS;
 const receiptClause=receipt.length?` AND EXISTS(
  SELECT 1 FROM r127_receipts WHERE character_id=? AND request_id=? AND payload_hash=? AND revision=?)`:'';
 return db.prepare(`UPDATE r127_pvp_bank_periods SET
   interest=interest+basis*rate/10000+
    ((CAST(? AS INTEGER)-period_start)/86400000-1)*(MIN((SELECT bank FROM r127_authority WHERE character_id=?)-interest,5000)*next_rate/10000),
   basis=MIN((SELECT bank FROM r127_authority WHERE character_id=?)-interest,5000),
   rate=next_rate,period_start=CAST(? AS INTEGER)
   WHERE character_id=? AND period_start<?${receiptClause}`).bind(today,characterId,characterId,today,characterId,today,...receipt);
}
export async function baselineRoute({req,env,ch,path,body,response,fail,publicPlaytest=false}){
 const sql=(query,...values)=>env.DB.prepare(query).bind(...values);
 const state=()=>sql(`SELECT a.wallet,a.bank,b.snapshot_revision,b.character_id,p.total_xp,
  COALESCE((SELECT SUM(e.assault) FROM r127_pvp_events e WHERE e.attacker=b.character_id
   AND e.event_id>COALESCE((SELECT MAX(f.through_event) FROM r127_pvp_fine_receipts f
   WHERE f.character_id=b.character_id),0)),0) AS outstanding,
  (SELECT protected_until FROM r127_pvp_lodging WHERE character_id=b.character_id) AS protected_until
  FROM r127_pvp_baselines b JOIN r127_authority a USING(character_id) JOIN r127_pvp_profiles p USING(character_id)
  WHERE b.character_id=? AND a.authority_ready=1`,ch.id).first();
 if(path==='/api/pvp/enroll'&&req.method==='POST'){
  const registration=await body(req);
  if(!publicPlaytest&&Object.keys(registration).length)fail(400,'No enrollment fields accepted');
  const current=await state();
  if(current)return response(current);
  let revision;
  if(publicPlaytest){
   if(!Number.isSafeInteger(registration.revision)||registration.revision<0)fail(400,'Save revision required');
   revision=registration.revision;
  }else{
   let approvals;
   try{approvals=JSON.parse(env.R127_DEVTEST_PVP_BASELINES||'{}');}catch{fail(503,'Invalid DEVTEST baseline configuration');}
   if(!approvals||Array.isArray(approvals)||typeof approvals!=='object')fail(503,'Invalid DEVTEST baseline configuration');
   revision=approvals[ch.id];
   if(!Number.isSafeInteger(revision)||revision<0)fail(403,'No reviewed DEVTEST save for this character');
  }
  const save=await sql('SELECT payload FROM r127_snapshots WHERE character_id=? AND revision=?',ch.id,revision).first();
  if(!save)fail(409,'Cloud save revision changed');
  const snapshot=JSON.parse(save.payload),p=snapshot.player;
  let profile=baselineProfile(snapshot);
  if(publicPlaytest){
   const wallet=p.bolts??0,bank=p.bankBolts??0;
   if(![wallet,bank].every(v=>Number.isSafeInteger(v)&&v>=0))fail(409,'Cloud save has invalid balances');
   const fallback=profile||{level:1,hp:100,attack:7,defense:0};
   profile={...gameplayProfile({...snapshot,player:{...p,flags:{...p.flags,pvpEquipmentReport:registration.equipment}}},fallback),wallet,bank};
  }
  if(!profile)fail(409,'Reviewed save has unsupported equipment or balances');
  const {level,hp,attack,defense,wallet,bank}=profile;
  const insert=sql(`INSERT INTO r127_pvp_baselines
   (character_id,snapshot_revision,level,hp,attack,defense,wallet,bank,owns_solace_room,owns_seaport_room)
   SELECT s.character_id,s.revision,?,?,?,?,?,?,?,? FROM r127_snapshots s
   JOIN r127_authority a USING(character_id)
   WHERE s.character_id=? AND s.revision=? AND a.authority_ready=0
   ON CONFLICT(character_id) DO NOTHING`,level,hp,attack,defense,wallet,bank,publicPlaytest&&p.flags.rustyRoomOwned?1:0,
   publicPlaytest&&p.flags.r6AnchorRoomOwned?1:0,ch.id,revision);
  const writes=[insert];
  if(publicPlaytest)writes.push(sql(`INSERT INTO r127_pvp_bank_periods
   SELECT ?,?,?,?,?,? WHERE changes()=1`,ch.id,...openingBankPeriod(snapshot,bank,Date.now())));
  const [result]=await env.DB.batch(writes);
  const enrolled=await state();
  if(!enrolled)fail(409,'Reviewed save or enrollment changed');
  return response(enrolled,result.meta.changes?201:200);
 }
 if(publicPlaytest&&path==='/api/pvp/bank')await advanceBankPeriods(env.DB,ch.id,Date.now()).run();
 const current=await state();
 if(!current)fail(403,'Reviewed DEVTEST enrollment required');
 if(path==='/api/pvp/room'&&req.method==='POST'){
  const data=await body(req),{requestId,establishment}=data;
  if(Object.keys(data).length!==2||typeof requestId!=='string'||!REQUEST_ID.test(requestId)||
     !['solace','seaport'].includes(establishment))fail(400,'Invalid room request');
  const now=Date.now();
  const ownedColumn=establishment==='solace'?'owns_solace_room':'owns_seaport_room';
  const price=establishment==='solace'?2000:3000;
  const result=await sql(`WITH room_status AS (
   SELECT a.character_id,a.wallet,(b.${ownedColumn}=1 OR EXISTS (
    SELECT 1 FROM r127_pvp_room_actions WHERE character_id=a.character_id AND establishment=?
   )) AS owns_room
   FROM r127_authority a JOIN r127_pvp_baselines b USING(character_id)
   WHERE a.character_id=? AND a.authority_ready=1
  )
  INSERT INTO r127_pvp_room_actions
   SELECT character_id,?,?,?,?,CASE WHEN owns_room THEN 0 ELSE ? END
   FROM room_status a WHERE (wallet>=? OR owns_room)
   AND NOT EXISTS(SELECT 1 FROM r127_pvp_events e WHERE e.attacker=a.character_id
    AND e.retaliates IS NULL AND e.created_at>?)
   ON CONFLICT(character_id,request_id) DO NOTHING`,
   establishment,ch.id,requestId,establishment,now,now+86400000,price,price,now-LODGING_LOCK_MS).run();
  const receipt=await sql('SELECT establishment,price FROM r127_pvp_room_actions WHERE character_id=? AND request_id=?',ch.id,requestId).first();
  if(!result.meta.changes){
   const {last_attack}=await sql(`SELECT MAX(created_at) AS last_attack FROM r127_pvp_events
    WHERE attacker=? AND retaliates IS NULL`,ch.id).first();
   if(last_attack!==null&&last_attack+LODGING_LOCK_MS>now){
    const minutes=Math.ceil((last_attack+LODGING_LOCK_MS-now)/60000);
    const hours=Math.floor(minutes/60), remainder=minutes%60;
    const duration=[hours&&hours+'h',remainder&&remainder+'m'].filter(Boolean).join(' ');
    fail(409,'Protected lodging unavailable for '+duration+' after your PvP attack.');
   }
  }
  if(!receipt)fail(409,'Insufficient carried Bolts for the room');
  if(receipt.establishment!==establishment)fail(409,'Room request ID reused');
  return response({...receipt,...await state(),replayed:!result.meta.changes});
 }
 if(path==='/api/pvp/fine'&&req.method==='POST'){
  const data=await body(req);
  if(Object.keys(data).length!==1||typeof data.requestId!=='string'||!REQUEST_ID.test(data.requestId))fail(400,'Invalid fine request');
  const result=await sql(`INSERT INTO r127_pvp_fine_receipts(character_id,request_id,through_event,amount,recorded_at)
   SELECT ?,?,MAX(e.event_id),SUM(e.assault),?
   FROM r127_pvp_events e JOIN r127_authority a ON a.character_id=e.attacker
   WHERE e.attacker=? AND a.authority_ready=1 AND e.assault>0
    AND e.event_id>COALESCE((SELECT MAX(through_event) FROM r127_pvp_fine_receipts WHERE character_id=?),0)
   HAVING SUM(e.assault)>0 AND SUM(e.assault)<=MAX(a.wallet)
   ON CONFLICT(character_id,request_id) DO NOTHING`,ch.id,data.requestId,Date.now(),ch.id,ch.id).run();
  const receipt=await sql('SELECT amount,through_event FROM r127_pvp_fine_receipts WHERE character_id=? AND request_id=?',ch.id,data.requestId).first();
  if(!receipt)fail(409,'No outstanding fine or insufficient carried Bolts');
  return response({...receipt,...await state(),replayed:!result.meta.changes});
 }
 if(path==='/api/pvp/bank'&&req.method==='GET'){
  const bridge=publicPlaytest||env.R127_DEVTEST_GAMEPLAY_BRIDGE==='true';
  if(!bridge)return response({...current,gameplayBridge:false});
  const marker=Number(new URL(req.url).searchParams.get('rescue')||0);
  if(!Number.isSafeInteger(marker)||marker<0)fail(400,'Invalid rescue marker');
  const sync=await sql(`SELECT payload,COALESCE(json_extract(payload,'$.pvpCarried'),json_extract(payload,'$.player.bolts')) AS carried
    FROM r127_snapshots WHERE character_id=?`,ch.id).first();
  const rescue=await sql(`SELECT r.event_id,r.restored_hp,
   (SELECT SUM(p.turns_lost) FROM r127_pvp_rescues p WHERE p.character_id=? AND p.event_id>?) AS turns_lost
   FROM r127_pvp_rescues r WHERE r.character_id=? AND r.event_id>? ORDER BY r.event_id DESC LIMIT 1`,
   ch.id,marker,ch.id,marker).first();
  const bankPeriod=publicPlaytest?await sql('SELECT interest,basis,rate,next_rate,period_start FROM r127_pvp_bank_periods WHERE character_id=?',ch.id).first():null;
  return response({...current,...(bankPeriod?{bank_period:bankPeriod}:{}),gameplayBridge:true,carried:sync?.carried,committed_xp:sync?(JSON.parse(sync.payload).pvpXp??savedExperience(JSON.parse(sync.payload))):current.total_xp,rescue});
 }
 if(path!=='/api/pvp/bank'||req.method!=='POST')fail(404,'PvP action unavailable');
 const data=await body(req),{requestId,action,amount}=data;
 if(Object.keys(data).length!==3||typeof requestId!=='string'||!REQUEST_ID.test(requestId)||
    !['deposit','withdraw'].includes(action)||!Number.isSafeInteger(amount)||amount<=0)fail(400,'Invalid bank request');
 const result=await sql(`INSERT INTO r127_pvp_bank_receipts
  SELECT character_id,?,?,? FROM r127_authority WHERE character_id=? AND authority_ready=1
  AND CASE WHEN ?='deposit' THEN wallet>=? AND bank<=9007199254740991-?
           ELSE bank>=? AND wallet<=9007199254740991-? END
  ON CONFLICT(character_id,request_id) DO NOTHING`,requestId,action,amount,ch.id,action,amount,amount,amount,amount).run();
 const receipt=await sql('SELECT action,amount FROM r127_pvp_bank_receipts WHERE character_id=? AND request_id=?',ch.id,requestId).first();
 if(!receipt)fail(409,'Insufficient funds or balance limit reached');
 if(receipt.action!==action||receipt.amount!==amount)fail(409,'Bank request ID reused');
 return response({...await state(),replayed:!result.meta.changes});
}
