import {mall} from './data/mall.mjs?v=self-sufficiency-1';
import {centralHeatingActive,fountainActive} from './utilities.mjs?v=self-sufficiency-1';
import {repairKeys} from './infrastructure.mjs?v=self-sufficiency-1';
import {items} from './data/items.mjs?v=self-sufficiency-1';
import {quantity,toolQuantity} from './restoration.mjs?v=self-sufficiency-1';

const atriumProject='mall-accessibility';
export const locationProjects={
 entrance:{title:'Security Checkpoint',reward:'+25 additional permanent Security'},
 fountain:{title:'Operational Grand Fountain',reward:'+25 Water/day and +2 Happiness while powered'},
 rink:{title:'Residential Tent City',reward:'+25 additional permanent Bedding'},
 supermarket:{title:'Indoor Greenhouse',reward:'+25 Food/day while powered and heated'},
 department:{title:'Community Workshop',reward:'50% reduction on eligible mall restoration time'},
 food:{title:'Communal Kitchen & Dining Hall',reward:'+25 Food/day and +15 Happiness'},
 cinema:{title:'Operational Movie Theater',reward:'+25 Happiness while powered and heated'},
 arcade:{title:'Scavenging Operations Center',reward:'1 random salvage item and 1 Fuel per elapsed in-game hour'},
 restrooms1:{title:'Community Showers',reward:'+15 Water/day and +20 Hygiene/day'},
 restrooms2:{title:'Community Laundry',reward:'+10 Water/day and +20 Hygiene/day'}
};
export const repurposeMaterials={
 entrance:{'baseball-bat':5,lumber:10,hardware:5,'lockset':2},
 fountain:{'water-filtration-system':1,'water-storage-tank':2,'plumbing-kit':5,'replacement-water-filter':5,'water-pump':1},
 rink:{'small-tent':5,'sleeping-bag':5,blanket:10},
 supermarket:{planter:5,seeds:5,soil:10,fertilizer:5,'watering-can':1,'garden-tools':1,'grow-light':5},
 department:{workbench:2,'bench-vise':2,lumber:10,hardware:5},
 food:{'commercial-range':2,'commercial-cookware':2,'commercial-refrigerator':2,'dining-set':5},
 cinema:{'movie-projector':1,'projection-screen':1,'movie-reel':5,'theater-seating':5,'sound-system':1},
 arcade:{backpack:5,flashlight:5,'baseball-bat':5,'two-way-radio':2,shelves:3,lumber:10,hardware:5},
 restrooms1:{'shower-stall-kit':5,'water-heater':2,'plumbing-kit':5,towel:10,cleaning:5},
 restrooms2:{'washing-machine':3,'clothes-dryer':3,'utility-sink':2,'plumbing-kit':5,'laundry-detergent':5}
};
export const reusableRepurposeTools={department:{tools:1}};
export const infrastructureMaterials={
 'central-generator':{'industrial-electrical-kit':2,'heavy-wiring':5,'industrial-breaker':2,'generator-battery':1,'fuel-pump':1,hardware:10},
 'central-hvac':{'industrial-electrical-kit':2,'heavy-wiring':5,'industrial-breaker':1,'blower-motor':2,'hvac-control-panel':1,'hvac-filter':5,hardware:10},
 fountain:{'water-filtration-system':1,'water-storage-tank':2,'plumbing-kit':5,'replacement-water-filter':5,'water-pump':1}
};
export const locationCompleted=(state,id)=>Boolean(locationProjects[id]&&state.phase?.majorProjects?.['repurpose:'+id]?.completed);
const restored=(state,id)=>{
 const room=id==='fountain'?'atrium':id;
 const done=state.phase?.rooms?.[room]?.done||{};
 const cleanRoom=room==='maintenance'?'service':room;
 const isClean=['debris','garbage','graffiti','sanitize'].every(key=>state.phase?.rooms?.[cleanRoom]?.done?.[key]||done[key]||state.projects?.[room+'-'+key]||room==='food'&&state.projects?.[key==='debris'?'food-debris':key==='sanitize'?'food-tables':'food-graffiti']);
 return isClean&&repairKeys(room).every(key=>done[key]||key==='paint'&&state.projects?.[room+'-paint']);
};
const accessibility=state=>Boolean(state.phase?.rooms?.westescalator?.done?.['escalator-repair']&&state.phase?.rooms?.eastescalator?.done?.['escalator-repair']);
const projectRoom=id=>id==='fountain'?'atrium':id;
const generatorInstalled=state=>Boolean(state.phase?.generators?.atrium?.enabled&&state.phase?.majorProjects?.['central-generator']?.completed);
const requirementsFor=id=>({
 entrance:[['restored','Main Entrance repairs and restoration'],['accessibility','Both escalator repairs and Mall Accessibility']],
 fountain:[['restored','Central Atrium repairs and restoration'],['generator','Central Generator installation']],
 rink:[['restored','Roller Rink repairs and restoration'],['hvac','Operational Central HVAC']],
 supermarket:[['restored','Supermarket repairs and restoration'],['generator','Central Generator installation'],['hvac','Operational Central HVAC']],
 department:[['restored','Department Store repairs and restoration'],['generator','Central Generator installation']],
 food:[['restored','Food Court repairs and restoration'],['greenhouse','Indoor Greenhouse completion'],['generator','Central Generator installation'],['hvac','Operational Central HVAC']],
 cinema:[['restored','Cinema repairs and restoration'],['generator','Central Generator installation'],['hvac','Operational Central HVAC']],
 arcade:[['restored','Video Arcade repairs and restoration'],['checkpoint','Security Checkpoint completion']],
 restrooms1:[['restored','First-floor restroom repairs and restoration'],['generator','Central Generator installation'],['hvac','Operational Central HVAC']],
 restrooms2:[['restored','Second-floor restroom repairs and restoration'],['generator','Central Generator installation'],['hvac','Operational Central HVAC']]
}[id]||[]);
export const majorProjects=[
 {id:atriumProject,title:'Mall Accessibility',description:'Repair both escalators to restore free movement throughout the mall.',rewardRp:100,reward:'Permanent Free Movement',requirements:[{id:'west-escalator',label:'West Escalator mechanical repair'},{id:'east-escalator',label:'East Escalator mechanical repair'}]},
 {id:'central-generator',location:'docks',title:'Central Generator',rewardRp:100,reward:'Mall-wide power while fueled · consumes 1 Fuel/day',requirements:[{id:'materials',label:'Industrial generator repair materials'},{id:'docks',label:'Clear Loading Docks'}]},
 {id:'central-hvac',location:'maintenance',title:'Central HVAC',rewardRp:100,reward:'+25 Warmth while central power is operational',requirements:[{id:'maintenance',label:'Maintenance Center repairs and restoration'},{id:'generator',label:'Central Generator installation'},{id:'materials',label:'Industrial HVAC repair materials'}]},
 ...Object.entries(locationProjects).map(([location,project])=>({id:'repurpose:'+location,location,...project,rewardRp:100,requirements:requirementsFor(location).map(([id,label])=>({id,label}))}))
];
export function majorProjectProgress(state,project=majorProjects[0]){
 const completedById={
  'west-escalator':Boolean(state.phase?.rooms?.westescalator?.done?.['escalator-repair']),
  'east-escalator':Boolean(state.phase?.rooms?.eastescalator?.done?.['escalator-repair']),
  accessibility:accessibility(state),generator:generatorInstalled(state),hvac:centralHeatingActive(state),
  maintenance:restored(state,'maintenance'),docks:Boolean(state.phase?.rooms?.docks?.done?.debris),
  materials:false,restored:project.location?restored(state,project.location):false,
  greenhouse:locationCompleted(state,'supermarket'),checkpoint:locationCompleted(state,'entrance')
 };
 if(project.id==='central-generator')completedById.materials=['industrial-electrical-kit','heavy-wiring','industrial-breaker','generator-battery','fuel-pump','hardware'].every(id=>quantity(state,id)>=({ 'industrial-electrical-kit':2,'heavy-wiring':5,'industrial-breaker':2,'generator-battery':1,'fuel-pump':1,hardware:10}[id]));
 if(project.id==='central-hvac')completedById.materials=['industrial-electrical-kit','heavy-wiring','industrial-breaker','blower-motor','hvac-control-panel','hvac-filter','hardware'].every(id=>quantity(state,id)>=({ 'industrial-electrical-kit':2,'heavy-wiring':5,'industrial-breaker':1,'blower-motor':2,'hvac-control-panel':1,'hvac-filter':5,hardware:10}[id]));
 if(project.location){
  for(const [id,label] of requirementsFor(project.location)){
   if(id==='generator')completedById.generator=generatorInstalled(state);
   if(id==='hvac')completedById.hvac=centralHeatingActive(state);
 