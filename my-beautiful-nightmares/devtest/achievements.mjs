// Permanent, device-local achievement evidence. No campaign-save fields or puzzle changes.
export const achievementKey='llw-mbn-achievements-v1';
export const chapterTitles=['A Little Nightmare','Things That Go Bump','Playing With Dead Things','Little Sinners','Something Wicked This Way Grows','Some Assembly Required','Home Before Midnight'];
const chapterArt=['tutorial','one','two','three','four','five','six'];
const chapterIcons=['item-repaired-bell','item-music','item-key','item-crow-feather','item-cookie','item-crowbar','item-light'];
const mandatory=['mumbles','living-doll','monster-under-the-bed','undertaker','werewolf','gargoyle','troll','living-scarecrow','witch','living-machine','marionettist','ghost','abomination'];
export const optionalIds=roster=>roster.filter(id=>!mandatory.includes(id));
const badge=(id,title,description,art,position='50% 50%')=>({id,title,description,art,position});
export const achievements=Object.freeze([
 ...chapterTitles.map((title,n)=>({...badge('chapter-'+n,title,n===0?'Complete the tutorial.':'Complete Chapter '+['','One','Two','Three','Four','Five','Six'][n]+'.','chapter-title-'+chapterArt[n]),icon:chapterIcons[n]})),
 ...[[1,'My First Friend','Recruit your first monster.'],[5,'A Growing Family','Discover 5 monsters.'],[10,'Misunderstood Monsters','Discover 10 monsters.'],[15,'Friends in Dark Places','Discover 15 monsters.'],[20,'Room for One More','Discover 20 monsters.'],[25,'My Beautiful Nightmares','Discover all 25 monsters.']].map(([n,title,description],i)=>badge('friends-'+n,title,description,['item-repaired-bell','item-cookie','item-music','item-light','item-key','item-chest-key'][i])),
 badge('alternate','A Different Way','Complete a puzzle using an alternate solution.','item-crowbar'),
 badge('optional-first','Curious Little Thing','Discover your first optional monster.','item-crow-feather'),
 badge('optional-all','Nothing to Be Afraid Of','Discover every optional monster.','item-toy'),
 {...badge('boiler-secret','Skeletons in the Boiler Room','Discovered the hidden room behind the boiler room wall.','six-storage'),icon:'skeleton',secret:true},
 {...badge('epilogue','Sweet Dreams','Complete the adventure through the epilogue.','bedroom','40% 50%'),icon:'mumbles'}
]);
export const futureAchievements=Object.freeze([
 badge('hide-unlock','????','',''),badge('hide-round','Ready or Not','Complete your first round.',''),badge('hide-best','You Can’t Hide From Me','Improve a previously established personal best time.','')
]);
// Reveal the secret achievement collection only after genuine collection completion.
export const hideAchievements=Object.freeze([
 badge('hide-unlock','Come Out, Come Out',"Unlock Lottie's Hide-and-Seek.",'hide-title'),
 badge('hide-round','Ready or Not','Complete your first round.','hide-garden'),
 badge('hide-best','You Can’t Hide From Me','Improve a previously established personal best time.','hide-pond')
]);
const validIds=new Set([...achievements,...hideAchievements].map(a=>a.id));
const clean=p=>({earned:[...new Set(Array.isArray(p?.earned)?p.earned.filter(id=>validIds.has(id)):[])],found:[...new Set(Array.isArray(p?.found)?p.found.filter(id=>typeof id==='string'):[])]});
export function readAchievements(storage=globalThis.localStorage){try{return clean(JSON.parse(storage.getItem(achievementKey)));}catch{return clean(null);}}
export function deriveAchievements(evidence,roster){
 const ids=new Set(evidence.found.filter(id=>roster.includes(id))),earned=new Set(evidence.earned);
 if(evidence.recruited||[...ids].some(id=>id!=='mumbles'))earned.add('friends-1');
 for(const n of [5,10,15,20,25])if(ids.size>=n)earned.add('friends-'+n);
 const optional=optionalIds(roster);
 if(optional.some(id=>ids.has(id)))earned.add('optional-first');
 if(optional.length&&optional.every(id=>ids.has(id)))earned.add('optional-all');
 if(roster.length===25&&ids.size===25)earned.add('hide-unlock');
 else for(const id of ['hide-unlock','hide-round','hide-best'])earned.delete(id);
 return [...earned];
}
export function mergeAchievements(previous,evidence,roster,storage=globalThis.localStorage){
 const disk=readAchievements(storage),known=new Set([...previous.earned,...disk.earned]);
 const found=[...new Set([...previous.found,...disk.found,...(evidence.found??[])])].filter(id=>roster.includes(id));
 const earned=deriveAchievements({earned:[...known,...(evidence.earned??[]).filter(id=>validIds.has(id))],found,recruited:evidence.recruited},roster);
 const profile={earned,found},newly=earned.filter(id=>!known.has(id));
 if(JSON.stringify(profile)!==JSON.stringify(disk))try{storage.setItem(achievementKey,JSON.stringify(profile));}catch{}
 return {profile,newly};
}
// Replay initializers synthesize earlier prerequisites. Never infer earlier completions from replay state.
export function completionEvidence(s,{replay=null,legacy=false}={}){
 const earned=[];
 if(!s)return earned;
 if(s.tutorial){if(s.tutorial===14&&!s.dialogue)earned.push('chapter-0');return earned;}
 const q=s.story??{};
 if(replay===null&&legacy)for(let n=1;n<s.chapter&&n<=6;n++)earned.push('chapter-'+n);
 if(!s.dialogue&&(replay===null||replay===s.chapter)){
  if(s.chapter===1&&q.chapterOneComplete)earned.push('chapter-1');
  if(s.chapter===2&&q.cemetery?.hedge)earned.push('chapter-2');
  if(s.chapter===3&&q.cathedral?.complete)earned.push('chapter-3');
  if(s.chapter===4&&(q.farm?.complete||s.finished))earned.push('chapter-4');
  if(s.chapter===5&&(q.workshop?.complete||s.finished))earned.push('chapter-5');
  if(s.chapter===6&&q.castle?.homecoming)earned.push('chapter-6');
 }
 if((replay===null||replay===6)&&q.castle?.storageVisited)earned.push('boiler-secret');
 if(replay!==8&&q.castle?.epilogue?.complete)earned.push('epilogue');
 if(legacy&&(q.cathedral?.coinBarter||q.farm?.web&&q.farm?.towerAccess||q.farm?.cabinet==='pried'||q.workshop?.crossing==='web'||q.workshop?.cabinet==='shattered'||['vampire','living-slime','spider-creature','troll'].includes(q.castle?.crossing)||q.castle?.storageOpen))earned.push('alternate');
 return earned;
}
// A route counts only when its actual gameplay outcome changes, never for selecting an ability or failed use.
const rules=[
 [1,'couch','mumbles',s=>s.acquired.includes('battery')],
 [2,'cottage-door','shadow-creature',s=>s.story.cemetery?.door],
 [2,'shed-opening','mumbles',s=>s.room==='gravedigger-shed-interior'],
 [2,'grave','monster-under-the-bed',s=>s.story.cemetery?.excavated],
 [2,'wolf','toy',s=>s.story.cemetery?.wolf],
 [3,'brother','siren',s=>s.story.cathedral?.singingAlternate],
 [3,'brother','sacristy-coin',s=>s.story.cathedral?.coinBarter],
 [3,'brother','doppelganger',s=>s.dialogue?.after==='brother-gone'||s.story.cathedral?.brotherGone],
 [3,'brother','spider',s=>s.dialogue?.after==='brother-gone'||s.story.cathedral?.brotherGone],
 [3,'sacristy-chest','shadow-creature',s=>s.dialogue?.after==='banshee'||s.found.includes('banshee')],
 [3,'bucket','living-doll',s=>s.story.cathedral?.bucketWorm],
 [3,'bucket','mumbles',s=>s.story.cathedral?.bucketWorm],
 [3,'troll','zombie',s=>s.story.cathedral?.toothResolved],
 [4,'gracie','toy',s=>s.story.farm?.gracieGone],
 [4,'bonnet','skeleton',s=>s.story.farm?.bonnetTaken],
 [4,'cabinet','banshee',s=>s.story.farm?.cabinet],
 [4,'cabinet','crowbar',s=>s.story.farm?.cabinet],
 [4,'tower','spider-creature',s=>s.story.farm?.towerAccess],
 [5,'slime','medusa',s=>s.story.workshop?.slime?.status==='stone'],
 [5,'fence','spider-creature',s=>s.story.workshop?.crossing],
 [5,'wendigo','siren',s=>s.story.workshop?.wendigoRevealed],
 [5,'cabinet','banshee',s=>s.story.workshop?.cabinet],
 [5,'cabinet','skeleton',s=>s.acquired.includes('glue')],
 [6,'doggie-door','mumbles',s=>s.story.castle?.kitchenOpen],
 [6,'caretaker-door','shadow-creature',s=>s.story.castle?.caretakerOpen],
 [6,'housekeeper-door','hellhound',s=>s.story.castle?.dogIn],
 [6,'housekeeper-door','six-dog-biscuit',s=>s.story.castle?.dogIn],
 [6,'contraption','living-machine',s=>s.story.castle?.observatory],
 [6,'secret-wall','the-hollow-stag',s=>s.story.castle?.button],
 [6,'basement-wall','banshee',s=>s.story.castle?.storageOpen],
 [6,'basement-wall','the-hollow-stag',s=>s.story.castle?.storageFound],
 [6,'floorboard','skeleton',s=>s.acquired.includes('six-garden-key')],
 ...['vampire','living-slime','spider-creature','troll'].map(id=>[6,'crossing',id,s=>s.story.castle?.crossing])
];
export function alternateProbe(s,target,selection){
 if(!selection)return ()=>false;
 const match=rules.find(([chapter,t,id])=>s.chapter===chapter&&t===target&&id===selection.id);
 if(!match)return ()=>false;
 const check=match[3],before=Boolean(check(s));
 return ()=>!before&&Boolean(check(s));
}
export function alternateDialogue(s,d){
 return Boolean(d&& !s.dialogue&& (
  d.sceneEffect==='farm-hypnosis'&&s.story.farm?.womanGone ||
  d.sceneEffect==='six-spiders'&&s.story.castle?.bathDone ||
  d.after==='six-retire'&&s.story.castle?.retired&&d.lines[0]?.[0]!=='You'&&d.lines[0]?.[0]!=='Gardener'
 ));
}
export function alternateInventory(chapter,ability,item){
 return (chapter===5&&ability==='living-slime'&&['broken-marionette','restrung-marionette'].includes(item))||(chapter===6&&(
  ability==='living-slime'&&item==='six-deflated-ball'||ability==='vampire'&&['six-flower-bulb','six-rusted-key'].includes(item)));
}

