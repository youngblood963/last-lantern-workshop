import {mall} from './data/mall.mjs?v=9';
import {items} from './data/items.mjs?v=2';
import {money} from './economy.mjs?v=2';
import {projectList,quantity,colors} from './restoration.mjs?v=2';
import {rules,needs,phase,assessment,waterRate,formatTime,recruit,house,cleaned,cleanKeys,capacity,furnishings,memberNames,professionDescriptions,nextDay} from './campaign.mjs?v=1';
import {usableStore,facilities,task,problem,minutesFor,startWork,removeFurnishing,transferSupply} from './work.mjs?v=1';

const improvementKeys=['bulb','electrical','lock','paint','plumbing','heating','bed','bunk','plant','harvest','cook','guard'];
export const needNames={food:'Food',water:'Water',shelter:'Shelter',warmth:'Warmth',security:'Security',happiness:'Happiness'};
export function panels({getState,text,button,openPanel,commit}){
 const state=getState;
 const roomName=id=>mall[id]?.name||'Unassigned';
 function needList(body,summary){
  for(const need of needs)text(body,needNames[need]+' · '+summary.provided[need]+'/'+summary.needed);
 }
 function stockLine(body){
  text(body,'Stored food '+quantity(state(),'food')+' · Stored water '+quantity(state(),'water')+' · Water production '+waterRate(state())+'/day');
 }
 function taskDetail(id,key,back){
  const s=state(),body=openPanel('Location task');
  const original=task(s,id,key);
  if(!original){button('Back',back,body);return;}
  text(body,original.label,'h3');
  let color, selection;
  if(key==='paint'||original.project?.paint){
   color=document.createElement('select');
   color.setAttribute('aria-label','Paint color');
   for(const item of colors)color.add(new Option(item.name,item.id));
   body.append(color);
  }
  const workers=Object.values(phase(s).workers).filter(w=>!w.job&&!w.guard);
  if(workers.length){
   selection=document.createElement('select');
   selection.setAttribute('aria-label','Worker');
   selection.add(new Option('Do it yourself',''));
   for(const worker of workers)selection.add(new Option(worker.name+' · '+worker.profession,worker.name));
   body.append(selection);
  }
  const information=text(body,'');
  const action=button('Start task',()=>commit(()=>startWork(s,id,key,{name:selection?.value||undefined,color:color?.value}),back),body);
  function refresh(){
   const spec=task(s,id,key,color?.value),name=selection?.value||undefined;
   const minutes=minutesFor(s,id,spec,phase(s).workers[name]);
   const issue=problem(s,id,spec,name);
   const requirements=[...Object.entries(spec.materials).map(([item,count])=>items[item].name+' '+quantity(s,item)+'/'+count),...spec.tools.map(item=>items[item]?.name+' (reusable)')];
   information.textContent=[minutes?minutes+' min': 'Ongoing duty',...requirements,issue].filter(Boolean).join(' · ');
   action.textContent=name?'Assign '+name+' · '+(minutes?minutes+' min':'Watch'):'Start task · '+minutes+' min';
   action.disabled=Boolean(issue);
  }
  color?.addEventListener('change',refresh);selection?.addEventListener('change',refresh);refresh();
  button('Back',back,body);
 }
 function room(id){
  const s=state(),body=openPanel(roomName(id)+' Restoration');
  const local=phase(s).rooms[id],ready=cleaned(s,id);
  text(body,'Restoration points '+s.points+' · '+(ready?'Clean and usable':'Cleaning required'));
  if(usableStore(id)){
   const cap=capacity(s,id);
   text(body,needs.slice(2).map(key=>needNames[key]+' '+cap[key]).join(' · '));
   text(body,'Residents · '+(Object.values(phase(s).workers).filter(w=>w.room===id).flatMap(memberNames).join(', ')||'None'));
   if(local?.facility)text(body,'Facility · '+facilities[local.facility][0]);
   if(local?.facility==='storage'&&s.era==='future'&&s.location===id&&s.inside){
    const section=text(body,'','details');
    text(section,'Stored supplies','summary');
    for(const entry of s.inventory.filter(entry=>entry?.id&&!items[entry.id]?.resale)){
     button('Store '+items[entry.id].name,()=>commit(()=>transferSupply(s,id,entry.id,true),()=>room(id)),section);
    }
    for(const [item,count] of Object.entries(local.stock||{})){
     button('Retrieve '+items[item].name+' · '+count,()=>commit(()=>transferSupply(s,id,item,false),()=>room(id)),section);
    }
   }
   if(local?.crop)text(body,'Crop · '+(s.day>=local.crop.ready?'Ready to harvest':'Ready on day '+local.crop.ready));
   for(const key of [...cleanKeys,...(ready?improvementKeys:[])]){
    if((key==='graffiti'||key==='paint')&&projectList(id).some(p=>p.id===id+'-'+key))continue;
    let label=task(s,id,key).label;
    if(local?.done[key])label+=' · Completed';
    button(label,()=>taskDetail(id,key,()=>room(id)),body);
   }
   if(ready){
    for(const item of Object.keys(furnishings)){
     if(quantity(s,item))button('Install '+items[item].name,()=>taskDetail(id,'install:'+item,()=>room(id)),body);
     if(local?.installed[item])button('Remove '+items[item].name+' · '+local.installed[item],()=>commit(()=>removeFurnishing(s,id,item)?'Furnishing returned to inventory.':'This furnishing cannot be removed here.',()=>room(id)),body);
    }
    for(const type of Object.keys(facilities))button(facilities[type][0],()=>taskDetail(id,'facility:'+type,()=>room(id)),body);
   }
  }else if(id==='food')button('Prepare food',()=>taskDetail(id,'cook',()=>room(id)),body);
  for(const project of projectList(id)){
   button(project.name+(s.projects[project.id]?' · Completed':''),()=>taskDetail(id,project.id,()=>room(id)),body);
  }
 }
 function community(){
  const s=state(),p=phase(s),body=openPanel('Community');
  const summary=assessment(s);
  text(body,'Population · '+summary.needed);
  stockLine(body);needList(body,summary);
  const rooms=Object.values(mall).filter(r=>usableStore(r.id)&&cleaned(s,r.id));
  function housing(group){
   const label=text(body,'Housing · '+roomName(group.room),'label');
   const select=document.createElement('select');
   select.add(new Option('Choose a cleaned room',''));
   for(const r of rooms)select.add(new Option(r.name,r.id));
   label.append(select);
   button('Assign room',()=>commit(()=>house(s,group.name,select.value)?'Housing updated.':'The room needs enough available shelter for the whole group.',community),body);
  }
  housing({name:'Player',room:p.playerRoom||'food'});
  for(const offer of p.offers){
   text(body,offer.name+' · '+offer.profession,'h3');
   text(body,offer.description+' '+professionDescriptions[offer.profession]+'. Can work.');
   text(body,offer.child?offer.child+' must join with '+offer.name+' and cannot work. Two units of each need per day.':'One unit of each need per day.');
   const projected=assessment(s,offer);
   text(body,'Projected shortages · '+(needs.filter(key=>projected.provided[key]<projected.needed).map(key=>needNames[key]+' '+(projected.needed-projected.provided[key])).join(', ')||'None'));
   button('Accept '+offer.name+(offer.child?' and '+offer.child:''),()=>commit(()=>recruit(s,offer.name,true),community),body);
   button('Reject '+offer.name,()=>commit(()=>recruit(s,offer.name,false),community),body);
  }
  for(const worker of Object.values(p.workers)){
   text(body,memberNames(worker).join(' and ')+' · '+worker.profession,'h3');
   text(body,professionDescriptions[worker.profession]+'.');
   housing(worker);
   if(worker.job)text(body,worker.job.spec.label+' · '+worker.job.left+' min remaining'+(p.minute+worker.job.left<=rules.end?' · '+formatTime(p.minute+worker.job.left):' · Continues tomorrow'));
   else if(worker.guard)button('End watch at '+roomName(worker.guard),()=>commit(()=>{delete worker.guard;},community),body);
   else {
    text(body,'Available to work.');
    button('Assign outside scavenging · '+rules.duration.scout+' min',()=>commit(()=>startWork(s,'food','scout',{name:worker.name}),community),body);
   }
   for(const person of summary.people.filter(person=>person.group===worker.name)){
    for(const [need,reason] of Object.entries(person.reasons)){
     const streak=worker.shortages[person.name]?.[need]||0;
     text(body,person.name+' · '+reason+(streak?' '+streak+' consecutive day(s).':''));
    }
   }
  }
  button('End day early',confirmEnd,body);
 }
 function confirmEnd(){
  const body=openPanel('End day');
  text(body,'Survivors work through 10:00 PM before daily needs are resolved.');
  button('End day and review results',()=>commit('endDay'),body);
  button('Keep playing',community,body);
 }
 function results(){
  const s=state(),r=phase(s).results,body=openPanel(r.final?'Campaign assessment':'Daily results');
  text(body,'Day '+r.day+' / '+rules.days+' · Population '+r.needed);
  needList(body,r);
  text(body,'Consumed · Food '+r.provided.food+' · Water '+r.provided.water);
  const produced=Object.entries(r.log.produced).map(([id,n])=>items[id].name+' ×'+n).join(', ');
  text(body,'Produced · '+(produced||'None'));
  text(body,'Earned '+money(r.log.earned)+' · Spent '+money(r.log.spent));
  for(const [label,list] of [['Restoration',r.log.restored],['Assignments',r.log.assignments],['Recruited',r.log.recruited],['Departed',r.departures]])text(body,label+' · '+(list.join(', ')||'None'));
  for(const person of r.people){
   for(const [need,reason] of Object.entries(person.reasons)){
    const streak=person.streaks?.[need];
    const risk=streak===rules.departure-1&&!r.departures.includes(person.name)?' Will leave tomorrow if this need remains unmet.':'';
    text(body,person.name+' · '+reason+(streak?' '+streak+' consecutive day(s).':'')+risk);
   }
  }
  const shortages=needs.filter(n=>r.provided[n]<r.needed);
  text(body,'Priorities · '+(shortages.map(n=>needNames[n]+' +'+(r.needed-r.provided[n])).join(', ')||'All needs met'));
  if(r.final){
   const days=phase(s).history;
   text(body,'Recorded days '+days.length+' · Days with all needs met '+days.filter(d=>needs.every(n=>d.provided[n]===d.needed)).length+' · Restoration points '+s.points);
  }else button('Start next day',()=>commit(()=>nextDay(s)),body);
 }
 return {room,community,results,confirmEnd};
}
