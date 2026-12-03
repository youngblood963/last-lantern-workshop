import {levelAt,MAX_XP,progression,rewards} from './pvp-progression.mjs';
import {baselineRoute} from './pvp-baseline.mjs';
import {settlementAreas} from './solace-presence.mjs';

const WINDOW_MS=72*60*60*1000;
const RETALIATION_MS=WINDOW_MS;
const MIN_ASSAULT_BOUNTY=20;
const ASSAULT_BOLTS_PER_LEVEL=12;
const HUNTER_PURSUIT_THRESHOLD=100;
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export function rewardBasisPoints(victorLevel,defeatedLevel){
 return rewards(victorLevel,defeatedLevel).bolts;
}

// Resolve a server-owned duel. Each round is simultaneous and uses verified stats.
function duel(attacker,defender){
 const hit=(from,to)=>Math.max(1,from.attack-to.defense);
 const attackerRounds=Math.ceil(defender.hp/hit(attacker,defender));
 const defenderRounds=Math.ceil(attacker.hp/hit(defender,attacker));
 return {attackerWins:attackerRounds<defenderRounds,decisive:attackerRounds!==defenderRounds};
}

export async function pvpRoute({req,env,ch,path,body,response,fail,publicPlaytest=false}){
 if(!ch)fail(404,'Create your permanent character first');
 if(path==='/api/pvp/enroll'||path==='/api/pvp/bank'||path==='/api/pvp/fine'||path==='/api/pvp/room')return baselineRoute({req,env,ch,path,body,response,fail,publicPlaytest});
 const db=env.DB;
 const sql=(statement,...args)=>db.prepare(statement).bind(...args);
 const profile=id=>sql(`SELECT p.*,a.wallet FROM r127_pvp_profiles p
  JOIN r127_authority a USING(character_id) WHERE p.character_id=? AND a.authority_ready=1`,id).first();
 if(path==='/api/pvp/bounty-feed'&&req.method==='GET'){
  const rows=await sql(`WITH feed AS (
   SELECT 'assault-' || e.event_id AS id,e.attacker AS actor,e.offense,e.assault AS amount,e.created_at AS at,
    CASE WHEN EXISTS (SELECT 1 FROM r127_pvp_events prior WHERE prior.attacker=e.attacker AND prior.assault>0
      AND prior.event_id<e.event_id AND prior.event_id>COALESCE((SELECT MAX(f.through_event)
       FROM r127_pvp_fine_receipts f WHERE f.character_id=e.attacker AND f.through_event<e.event_id),0))
    THEN 'Bounty increased' ELSE 'Bounty issued' END AS change
   FROM r127_pvp_events e WHERE e.assault>0
   UNION ALL
   SELECT 'payment-' || through_event,character_id,'Bounty paid',amount,recorded_at,NULL FROM r127_pvp_fine_receipts
   UNION ALL
   SELECT 'ordinary-' || event_key || '-' || character_id,character_id,offense,amount,recorded_at,'Survivor report'
   FROM r127_pvp_ordinary_feed
  )
  SELECT c.name,feed.offense,feed.amount,feed.at,feed.change,
   COALESCE((SELECT SUM(e.assault) FROM r127_pvp_events e WHERE e.attacker=feed.actor
    AND e.event_id>COALESCE((SELECT MAX(f.through_event) FROM r127_pvp_fine_receipts f WHERE f.character_id=feed.actor),0)),0)+COALESCE((SELECT g.wanted FROM r127_pvp_gameplay_receipts g WHERE g.character_id=feed.actor ORDER BY revision DESC LIMIT 1),0) AS outstanding
  FROM feed JOIN r127_characters c ON c.id=feed.actor ORDER BY feed.at DESC,feed.id DESC LIMIT 50`).all();
  return response({notices:rows.results});
 }
 const own=await profile(ch.id);
 if(!own)fail(403,'Character is outside the verified DEVTEST PvP cohort');
 const receipt=id=>sql('SELECT * FROM r127_pvp_events WHERE attacker=? AND request_id=?',ch.id,id).first();
 const params=new URL(req.url).searchParams;
 const pageSize=25;
 if(path==='/api/pvp/opponents'&&req.method==='GET'){
  const after=params.get('after')||'';
  if(after&&(!after.startsWith('char-')||!UUID.test(after.slice(5))))fail(400,'Invalid opponent cursor');
  const areas=settlementAreas(env,new URL(req.url).origin);
  const lookup=Object.entries(areas).map(([key,area])=>`WHEN ${area.members} THEN '${key}'`).join(' ');
  const saved=await sql(`SELECT CASE ${lookup} END AS area FROM r127_snapshots s WHERE s.character_id=?`,ch.id).first();
  const area=areas[saved?.area];
  const location=area?`AND EXISTS (SELECT 1 FROM r127_snapshots s WHERE s.character_id=p.character_id AND ${area.members})`:'';
  const {results}=await sql(`SELECT c.id,c.name,p.level FROM r127_pvp_profiles p
   JOIN r127_characters c ON c.id=p.character_id JOIN r127_authority a USING(character_id)
   WHERE a.authority_ready=1 AND p.character_id<>? AND p.character_id>? ${location}
   ORDER BY p.character_id LIMIT ?`,ch.id,after,pageSize+1).all();
  const opponents=results.slice(0,pageSize);
  return response({characterId:ch.id,opponents,next:results.length>pageSize?opponents.at(-1).id:null});
 }
 if(path==='/api/pvp/encounter'&&req.method==='GET'){
  const target=params.get('target');
  if(!target||target===ch.id||!await profile(target))fail(404,'Opponent is unavailable');
  const retaliation=await sql(`SELECT e.request_id FROM r127_pvp_events e
   WHERE e.attacker=? AND e.defender=? AND e.retaliates IS NULL AND e.created_at+?>?
   AND NOT EXISTS(SELECT 1 FROM r127_pvp_events r WHERE r.defender=e.attacker AND r.retaliates=e.request_id)
   ORDER BY e.event_id DESC LIMIT 1`,target,ch.id,RETALIATION_MS,Date.now()).first();
  return response({retaliates:retaliation?.request_id??null});
 }
 if(path==='/api/pvp/history'&&req.method==='GET'){
  const cursor=params.get('before');
  const before=cursor===null?Number.MAX_SAFE_INTEGER:Number(cursor);
  if(!Number.isSafeInteger(before)||before<1)fail(400,'Invalid combat history cursor');
  const now=Date.now();
  const {results}=await sql(`SELECT e.*,a.name AS attacker_name,d.name AS defender_name,
   CASE WHEN e.retaliates IS NULL THEN e.created_at+? END AS retaliation_expires_at,
   CASE WHEN e.retaliates IS NULL THEN COALESCE(r.created_at,e.created_at+?)+?
        ELSE e.created_at+? END AS cooldown_expires_at,
   CASE WHEN e.retaliates IS NULL AND r.request_id IS NULL AND e.created_at+?>?
        THEN 1 ELSE 0 END AS retaliation_pending,
   CASE WHEN e.retaliates IS NULL AND e.defender=? AND r.request_id IS NULL AND e.created_at+?>?
        THEN 1 ELSE 0 END AS can_retaliate
   FROM r127_pvp_events e
   JOIN r127_characters a ON a.id=e.attacker JOIN r127_characters d ON d.id=e.defender
   LEFT JOIN r127_pvp_events r ON r.defender=e.attacker AND r.retaliates=e.request_id
   WHERE (e.attacker=? OR e.defender=?) AND e.event_id<? ORDER BY e.event_id DESC LIMIT ?`,
   RETALIATION_MS,RETALIATION_MS,WINDOW_MS,WINDOW_MS,RETALIATION_MS,now,ch.id,RETALIATION_MS,now,ch.id,ch.id,before,pageSize+1).all();
  const events=results.slice(0,pageSize);
  const { outstanding }=await sql(`SELECT COALESCE(SUM(assault),0) AS outstanding FROM r127_pvp_events
   WHERE attacker=? AND event_id>COALESCE((SELECT MAX(through_event) FROM r127_pvp_fine_receipts WHERE character_id=?),0)`,ch.id,ch.id).first();
  return response({characterId:ch.id,wallet:own.wallet,outstanding,events,next:results.length>pageSize?events.at(-1).event_id:null});
 }
 if(path!=='/api/pvp/attack'||req.method!=='POST')fail(404,'PvP action unavailable');
 const data=await body(req);
 const {requestId,target,retaliates=null}=data;
 if(Object.keys(data).some(key=>!['requestId','target','retaliates'].includes(key))||
    typeof requestId!=='string'||!UUID.test(requestId)||typeof target!=='string'||
    !target.startsWith('char-')||!UUID.test(target.slice(5))||target===ch.id||
    (retaliates!==null&&(typeof retaliates!=='string'||!UUID.test(retaliates))))fail(400,'Invalid PvP request');
 function replay(event){
  if(event.defender!==target||event.retaliates!==retaliates)fail(409,'PvP request ID reused');
  return response({event,replayed:true});
 }
 const prior=await receipt(requestId);
 if(prior)return replay(prior);
 const enemy=await profile(target);
 if(!enemy)fail(404,'Opponent is unavailable');
 const now=Date.now();
 const usable=p=>p.level>=p.equipment_level?p:{...p,hp:progression[p.level-1].hp,attack:7,defense:0};
 const resultOfDuel=duel(usable(own),usable(enemy));
 const [winner,loser]=resultOfDuel.attackerWins?[own,enemy]:[enemy,own];
 const lethal=(publicPlaytest||env.R127_DEVTEST_GAMEPLAY_BRIDGE==='true')&&resultOfDuel.decisive&&
  Boolean(await sql('SELECT 1 AS enrolled FROM r127_pvp_baselines WHERE character_id=?',loser.character_id).first());
 const murder=lethal&&resultOfDuel.attackerWins&&!retaliates;
 const {bolts:rate,xp:xpRate}=rewards(winner.level,loser.level);
 const xp=Math.min(MAX_XP-winner.total_xp,Math.floor(loser.total_xp*xpRate/10000));
 const winnerAfter=levelAt(winner.total_xp+xp),loserAfter=levelAt(loser.total_xp-xp);
 const assault=retaliates?0:murder?Math.max(50,enemy.level*30):Math.max(MIN_ASSAULT_BOUNTY,enemy.level*ASSAULT_BOLTS_PER_LEVEL);
 // D1 serializes writes. Evaluate pair eligibility and current wallet inside the
 // same INSERT that fires the atomic ledger trigger.
 const areas=Object.values(settlementAreas(env,new URL(req.url).origin));
 const colocated=areas.map(({roster,members})=>`(
  EXISTS(SELECT 1 FROM r127_snapshots s WHERE s.character_id=? AND ${roster})
  AND EXISTS(SELECT 1 FROM r127_snapshots s WHERE s.character_id=? AND ${members})
 )`).join(' OR ');
 const result=await sql(`INSERT INTO r127_pvp_events
  (attacker,defender,request_id,winner,loser,bolts,assault,created_at,retaliates,lethal,offense,
   xp_transferred,winner_level_before,loser_level_before,winner_level_after,loser_level_after)
  SELECT ?,?,?,?,?,
   (a.wallet/10000)*CAST(? AS INTEGER)+((a.wallet%10000)*CAST(? AS INTEGER))/10000,
   CASE WHEN EXISTS (
    SELECT 1 FROM r127_pvp_reviewed_warrants w JOIN r127_pvp_events offense ON offense.event_id=w.assault_event
    WHERE offense.attacker=? AND offense.assault>=? AND w.expires_at>?
      AND offense.event_id>COALESCE((SELECT MAX(through_event) FROM r127_pvp_fine_receipts WHERE character_id=?),0)
   ) THEN 0 ELSE ? END,?,?,?,?,?,?,?,?,?
  FROM r127_authority a WHERE a.character_id=? AND a.authority_ready=1
   AND (SELECT COUNT(*) FROM r127_pvp_profiles p WHERE
    (p.character_id=? AND p.total_xp=? AND p.level=? AND p.hp=? AND p.attack=? AND p.defense=? AND p.equipment_level=?)
    OR (p.character_id=? AND p.total_xp=? AND p.level=? AND p.hp=? AND p.attack=? AND p.defense=? AND p.equipment_level=?))=2
   AND (${colocated})
   AND NOT EXISTS (SELECT 1 FROM r127_pvp_lodging WHERE character_id IN (?,?) AND protected_until>?)
   AND (
   (? IS NULL AND NOT EXISTS (
    SELECT 1 FROM r127_pvp_events e LEFT JOIN r127_pvp_events r
      ON r.defender=e.attacker AND r.retaliates=e.request_id
    WHERE ((e.attacker=? AND e.defender=?) OR (e.attacker=? AND e.defender=?))
      AND e.retaliates IS NULL AND COALESCE(r.created_at,e.created_at+?)+?>?
   )) OR (? IS NOT NULL AND EXISTS (
    SELECT 1 FROM r127_pvp_events e WHERE e.attacker=? AND e.defender=? AND e.request_id=?
     AND e.retaliates IS NULL AND e.created_at+?>?
     AND NOT EXISTS (SELECT 1 FROM r127_pvp_events r WHERE r.defender=e.attacker AND r.retaliates=e.request_id)
   )))
  ON CONFLICT(attacker,request_id) DO NOTHING RETURNING event_id`,
  ch.id,target,requestId,winner.character_id,loser.character_id,rate,rate,target,HUNTER_PURSUIT_THRESHOLD,now,target,assault,now,retaliates,lethal?1:0,murder?'Murder':'Assault',xp,winner.level,loser.level,winnerAfter,loserAfter,loser.character_id,
  ...[own,enemy].flatMap(p=>[p.character_id,p.total_xp,p.level,p.hp,p.attack,p.defense,p.equipment_level]),
  ...areas.flatMap(()=>[ch.id,target]),ch.id,target,now,
  retaliates,ch.id,target,target,ch.id,RETALIATION_MS,WINDOW_MS,now,
  retaliates,target,ch.id,retaliates,RETALIATION_MS,now).first();
 const event=await receipt(requestId);
 if(result)return response({event},201);
 if(event)return replay(event);
 fail(409,'Attack blocked by settlement eligibility, lodging protection, retaliation rules, cooldown or changed combat stats');
}
