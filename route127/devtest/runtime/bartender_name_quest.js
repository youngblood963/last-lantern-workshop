/* DEVTEST. The Lounge bartender keeps a stable internal identity. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;
const title="What's in a Name?", glass="Bartender's Shot Glass";
const names=['Walter','Frank','Arthur','Henry','Rex'];
const clues=[
 ['Mara Ellison','Walter','Walter, I think. Heard somebody call him that once.'],
 ['Gideon Shaw','Frank','Frank. Pretty sure it was Frank. Wouldn’t put money on it, though.'],
 ['Sentinel D-04',null,'No matching identity found. Suggested designation: Beverage Distribution Specialist.'],
 ['Nadia Holt','Arthur','Arthur, possibly. Our civilian records are incomplete.'],
 ['Jessica Mercer',null,'I’ve known him for years, and I’ve never actually asked.'],
 ['Professor Rehash','Rex','Rex! Absolutely certain. Now, what was your name again?'],
 ['Rani Kapoor','Henry','Henry, I think. He showed me a shot glass with that name engraved underneath. Wouldn’t sell it.']
];
const start="What's Your Name?", ask="Ask About the Bartender", guess="I Know Your Name!";
const custom='Make Up a Name', cancel='Cancel Bartender Name';
const q=()=>player.flags.bartenderNameQuest;
const here=()=>globalThis.Route127Motel?.here();
const lounge=()=>here()&&stage==='motelLounge'&&Route127Dominion.cleared();
function contact(){
 if(!here())return null;
 if(stage==='dominionCheckpoint')return clues[player.flags.newDominion?.npc]||null;
 if(stage==='motelJessica'&&Route127Dominion.cleared())return clues[4];
 if(stage==='dominionRear'&&!player.flags.newDominion?.fenceQuote)return clues[5];
 if(stage==='motelRani'&&Route127Dominion.cleared())return clues[6];
 return null;
}
const ready=state=>clues.every(([name])=>Object.hasOwn(state.questioned,name));
const displayName=()=>q()?.name||'Bartender';
const matchedName=value=>names.find(name=>name.toLowerCase()===value.toLowerCase());
const speaker=(name,line)=>add(name.toUpperCase()+' > '+line,'bright');
function save(message){
 if(message)add(message,'reward');
 v49Autosave();
 GraphicalUI.schedule();
}
function refresh(){return renderCurrentChoices();}
function assess(state,value){
 if(state.phase!=='guess')return;
 const correct=value.toLowerCase()==='henry';
 state.correct=correct;
 state.phase='name';
 delete state.custom;
 if(correct){
  speaker('Bartender','Well, I’ll be damned. Haven’t heard that name in years. Here. You’ve earned this.');
  r18RetainRoadReward(glass,'accessory');
 }else speaker('Bartender',value.toLowerCase()==='rex'?'Rex? What am I, a damn dog?':'Nope. But I suppose I’ve been called worse.');
 speaker('Bartender','You went through all that trouble? Hell, call me whatever you want.');
 save();
}
function nameBartender(state,value){
 if(state.phase!=='name')return;
 state.name=value;
 state.phase='done';
 delete state.custom;
 gainXp(500);
 save('QUEST COMPLETED — '+title);
}
function options(){
 const state=q();
 if(lounge()){
  if(!state)return [start];
  if(state.phase==='investigate'&&ready(state))return [guess];
  if(['guess','name'].includes(state.phase)){
   const prefix=state.phase==='guess'?'Guess ':'Call Him ';
   return [...names.map(name=>prefix+name),custom];
  }
 }
 const person=contact();
 if(person&&state?.phase==='investigate')return [ask];
 return [];
}
const direct=r5DirectChoices;
r5DirectChoices=function(labels){
 const extra=options();
 return direct.call(this,extra.length&&Array.isArray(labels)?[...new Set([...labels.slice(0,-1),...extra,...labels.slice(-1)])]:labels);
};
const handle=handleCommandCore;
handleCommandCore=async function(raw){
 const mapped=String(r5Mapped(raw)||raw).trim(),cmd=mapped.toLowerCase(),state=q(),person=contact();
 if(busy)return handle.apply(this,arguments);
 if(lounge()){
  if(cmd===start.toLowerCase()&&!state){
   player.flags.bartenderNameQuest={phase:'investigate',questioned:{}};
   speaker('Bartender','My name? Now there’s a question nobody’s asked in a long time. Ask around. Everyone seems to know everything around here.');
   save('NEW QUEST — '+title);return refresh();
  }
  if(cmd===guess.toLowerCase()&&state?.phase==='investigate'&&ready(state)){
   state.phase='guess';save();return refresh();
  }
  if(['guess','name'].includes(state?.phase)){
   if(cmd===custom.toLowerCase()){
    state.custom=true;save();
    add('Type SUBMIT BARTENDER NAME followed by the name, or CANCEL BARTENDER NAME.','system');
    return refresh();
   }
   if(cmd===cancel.toLowerCase()){
    delete state.custom;save();return refresh();
   }
   const prefix=state.phase==='guess'?'guess ':'call him ';
   const fixed=cmd.startsWith(prefix)&&matchedName(mapped.slice(prefix.length));
   let value=fixed;
   if(!fixed&&state.custom&&cmd.startsWith('submit bartender name ')){
    value=String(raw).trim().slice('submit bartender name '.length).trim();
    const error=r7NameError(value);
    if(error){add(error,'system');return;}
   }
   if(value){
    if(state.phase==='guess')assess(state,value);
    else nameBartender(state,value);
    return refresh();
   }
  }
 }
 if(cmd===ask.toLowerCase()&&person&&state?.phase==='investigate'){
  const [name,lead,line]=person;
  speaker(name,line);
  if(!Object.hasOwn(state.questioned,name)){
   state.questioned[name]=lead;
   save('QUEST UPDATED — '+title);
  }
  return refresh();
 }
 return handle.apply(this,arguments);
};
const describe=FocusedEntry.describe;
FocusedEntry.describe=function(){
 if(lounge()&&q()?.custom&&['guess','name'].includes(q().phase))
  return {key:'bartender-name-'+q().phase,title:q().phase==='guess'?'Guess the bartender’s name':'Name the bartender',
   label:'Name',maxLength:20,cancel:cancel.toLowerCase(),validate:r7NameError,format:value=>'submit bartender name '+value};
 return describe.call(this);
};
const people=RouteIdentity.people;
RouteIdentity.people=function(){
 return people.call(this).map(person=>person.key==='Bartender'?{...person,name:displayName()}:person);
};
const graphicalChoices=GraphicalUI.choices;
GraphicalUI.choices=function(){
 const rows=graphicalChoices.apply(this,arguments),name=q()?.name;
 if(!lounge()||!name)return rows;
 return rows.map(row=>{
  if(!['talk to bartender','inspect bartender'].includes(row.command))return row;
  const label=(row.command.startsWith('talk')?'Talk to ':'Inspect ')+name;
  return {...row,label,presentationSource:label};
 });
};
GEAR[glass]={type:'accessory',rarity:'rare',description:"He's poured more memories into this glass than whiskey."};
const protectedGear=protectedUniqueEquipment;
protectedUniqueEquipment=function(name){return name===glass||protectedGear.apply(this,arguments);};
const drink=Economy.drink, rates={BEER:.05,SHOT:.09,'HOUSE SPECIAL':.15};
Economy.drink=function(order){
 if(player.accessory!==glass||!Object.hasOwn(rates,order[0]))return drink.call(this,order);
 const base=Math.max(order[2],Math.ceil(player.maxHp*rates[order[0]]));
 return drink.call(this,[order[0],order[1],Math.round(base*1.1)]);
};
globalThis.Route127BartenderName=Object.freeze({
 options,displayName,
 journal(){
  const state=q();
  if(!state)return null;
  const completed=state.phase==='done';
  const details=completed?['The bartender now goes by '+state.name+'.']:
   [Object.keys(state.questioned).length+' of '+clues.length+' witnesses questioned.',
    ...clues.map(([name])=>name+': '+(Object.hasOwn(state.questioned,name)?state.questioned[name]||'Questioned; no name': 'Still to ask')),
    state.phase==='name'?'Choose what to call the bartender.':ready(state)?'Return to the Lounge with your findings.':'Ask around the Motel and the checkpoint.'];
  return {title,completed,details};
 }
});
})();
