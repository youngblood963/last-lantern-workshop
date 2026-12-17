// Pure successful-state routing: presentation is derived from already committed
// puzzle outcomes, never changes a puzzle flag, inventory, or recruitment.
const changed=(a,b,path)=>{const get=s=>path.split('.').reduce((v,k)=>v?.[k],s);return !get(a)&&Boolean(get(b));};
const got=(a,b,id)=>!a.acquired.includes(id)&&b.acquired.includes(id);
export function abilityFeedback(before,after,target,ability){
 if(!before||!ability||!before.found.includes(ability))return null;
 const flag=p=>changed(before,after,'story.'+p);
 if(target==='bucket'&&['living-doll','mumbles'].includes(ability)&&flag('cathedral.bucketWorm'))return {effect:ability==='mumbles'?'bucket-shrink':'bucket-crawl'};
 if(ability==='skeleton'){
  if(target==='bonnet'&&got(before,after,'bonnet'))return {effect:'farm-hand-closeup'};
  if(target==='cabinet'&&got(before,after,'glue'))return {effect:'five-hand-closeup'};
  if(target==='floorboard'&&got(before,after,'six-garden-key'))return {effect:'six-hand-closeup'};
 }
 if(ability==='marionettist'&&target==='den-door'&&after.dialogue?.after==='six-retire')return {effect:'six-marionettist'};
 if(ability==='living-scarecrow'&&target==='contraption'&&flag('castle.observatory'))return {effect:'six-mechanical',crow:true};
 if(ability==='zombie'&&((target==='floorboard'&&flag('castle.floorRot'))||(target==='boards'&&flag('workshop.boards'))))return {kind:'decay',duration:2200};
 if(ability==='banshee'&&((target==='cabinet'&&(flag('farm.cabinet')||flag('workshop.cabinet')))||(target==='basement-wall'&&flag('castle.storageOpen'))))return {kind:'shatter',duration:1500};
 if(target==='tower'&&flag('farm.towerAccess')&&['troll','spider-creature'].includes(ability))return {kind:ability==='troll'?'grow':'web',art:ability==='troll'?'farm-tower-vines':'farm-tower-web',duration:3300};
 if(target==='fence'&&flag('workshop.crossing')&&['troll','spider-creature'].includes(ability))return {kind:ability==='troll'?'grow':'web',art:ability==='troll'?'five-overgrowth':'five-web',duration:3300};
 if(['broken-gargoyle','original-gargoyle'].includes(target)&&flag('castle.gargoyleRestored'))return {kind:({medusa:'stone','living-slime':'slime'}[ability]??'restore'),duration:2400};
 if(target==='crossing'&&flag('castle.crossing')){
  const kind={troll:'restore',vampire:'restore',medusa:'stone','living-slime':'slime','spider-creature':'web'}[ability];
  if(kind)return {kind,duration:kind==='web'||kind==='slime'?3000:2400};
 }
 if(target==='slime'&&ability==='medusa'&&before.story.workshop?.slime?.status==='moving'&&after.story.workshop?.slime?.status==='stone')return {kind:'stone',duration:1500};
 return null;
}
export function inventoryFeedback(before,after,item,ability){
 const next=after.inventory.find(id=>!before.inventory.includes(id));
 if(!next||after.inventory.includes(item)||!before.inventory.includes(item))return null;
 const kind={witch:'magic',vampire:'restore',troll:'grow','living-slime':'slime'}[ability];
 return kind?{kind,from:item,to:next,duration:kind==='grow'?3300:1800}:null;
}
