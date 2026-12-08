import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {phase,arrivals,rules,roomState} from '../campaign.mjs';
import {startWork} from '../work.mjs';
import {completeMajorProjects,majorProjectProgress,freeMovementUnlocked,movementDuration} from '../major-projects.mjs';
import {panels} from '../community-ui.mjs';

function restoreAtrium(state){
 for(const id of ['debris','garbage','graffiti','sanitize','electrical','bulb','plumbing','fountain'])roomState(state,'atrium').done[id]=true;
}
function completeEscalator(state,id){roomState(state,id).done['escalator-repair']=true;}
const reload=state=>load({getItem:name=>name===key?serialize(state):null});

test('Central Atrium project remains incomplete until all three requirements are met',()=>{
 const neither=fresh();restoreAtrium(neither);
 assert.deepEqual(majorProjectProgress(neither).map(item=>item.complete),[true,false,false]);
 assert.deepEqual(completeMajorProjects(neither),[]);
 const one=fresh();restoreAtrium(one);completeEscalator(one,'westescalator');
 assert.deepEqual(majorProjectProgress(one).map(item=>item.complete),[true,true,false]);
 assert.deepEqual(completeMajorProjects(one),[]);
 const incompleteAtrium=fresh();completeEscalator(incompleteAtrium,'westescalator');completeEscalator(incompleteAtrium,'eastescalator');
 assert.deepEqual(majorProjectProgress(incompleteAtrium).map(item=>item.complete),[false,true,true]);
 assert.deepEqual(completeMajorProjects(incompleteAtrium),[]);
 restoreAtrium(incompleteAtrium);
 assert.deepEqual(majorProjectProgress(incompleteAtrium).map(item=>item.complete),[true,true,true]);
});

test('finishing the final repair awards 100 RP once and advances RP recruitment',()=>{
 const s=fresh();s.intro=12;s.setupActive=false;s.location='eastescalator';
 restoreAtrium(s);completeEscalator(s,'westescalator');
 roomState(s,'eastescalator').done.electrical=true;
 roomState(s,'eastescalator').done.bulb=true;
 phase(s).recruitment.cursor=0;phase(s).recruitment.seen=[];
 const result=startWork(s,'eastescalator','escalator-repair',{devtest:true});
 assert.match(result,/MAJOR PROJECT COMPLETED/);
 assert.equal(s.points,120); // 10 repair + 10 completed-room bonus + 100 project bonus
 assert.equal(phase(s).dayLog.rp,120);
 assert.equal(phase(s).majorProjects['central-atrium-restoration'].completed,true);
 assert.equal(freeMovementUnlocked(s),true);
 assert.ok(phase(s).offers.length>=2);
 assert.equal(phase(s).notices.filter(notice=>notice.id==='major-project:central-atrium-restoration').length,1);
 completeMajorProjects(s);
 assert.equal(s.points,120);
 assert.equal(phase(s).dayLog.rp,120);
});

test('qualifying legacy saves migrate and persist the project without duplicate RP',()=>{
 const legacy=fresh();restoreAtrium(legacy);completeEscalator(legacy,'westescalator');completeEscalator(legacy,'eastescalator');
 legacy.points=40;
 let s=reload(legacy);
 assert.equal(freeMovementUnlocked(s),true);
 assert.equal(s.points,140);
 assert.equal(phase(s).dayLog.rp,100);
 assert.equal(phase(s).majorProjects['central-atrium-restoration'].bonusAwarded,true);
 s=reload(s);
 assert.equal(s.points,140);
 assert.equal(phase(s).dayLog.rp,100);
 assert.equal(phase(s).notices.filter(notice=>notice.id==='major-project:central-atrium-restoration').length,1);
});

test('Free Movement removes travel and entry time only, including after generator changes',()=>{
 const s=fresh();
 assert.equal(movementDuration(s,'travel',rules),5);
 assert.equal(movementDuration(s,'entry',rules),5);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.equal(movementDuration(s,'portal',rules),0);
 assert.equal(movementDuration(s,'trade',rules),0);
 assert.equal(movementDuration({...s,setupActive:true},'travel',rules),0);
 s.phase.freeMovement=true;
 assert.equal(movementDuration(s,'travel',rules),0);
 assert.equal(movementDuration(s,'entry',rules),0);
 assert.equal(movementDuration(s,'furniture',rules),15);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.equal(freeMovementUnlocked(s),true);
});

test('Major Projects panel shows outstanding requirements and completed achievement',()=>{
 const s=fresh(),root={children:[]};
 const text=(parent,value,tag='p')=>{const node={value,tag,children:[]};parent.children.push(node);return node;};
 const ui=panels({getState:()=>s,text,openPanel:()=>root});
 ui.majorProjects();
 assert.ok(root.children.some(node=>node.value==='○ Central Atrium fully restored'));
 assert.ok(root.children.some(node=>node.value==='○ West Escalator mechanical repair'));
 assert.ok(root.children.some(node=>node.value==='+100 RP'));
 restoreAtrium(s);completeEscalator(s,'westescalator');completeEscalator(s,'eastescalator');completeMajorProjects(s);
 root.children=[];ui.majorProjects();
 assert.ok(root.children.some(node=>node.value==='Central Atrium Restoration · COMPLETED'));
 assert.ok(root.children.some(node=>node.value==='Completed achievement · reward already claimed.'));
});

test('the arcade connects to the west concourse in both eras without changing travel time',async()=>{
 const {move,back}=await import('../state.mjs');
 const {mall}=await import('../data/mall.mjs');
 for(const era of ['future','past']){
  const s={...fresh(),era,location:'east2'};
  assert.equal(move(s,'arcade'),false);
  assert.equal(mall.east2.links.includes('cinema'),true);
  s.location='west2';
  assert.equal(movementDuration(s,'travel',rules),5);
  assert.equal(move(s,'arcade'),true);
  assert.equal(back(s),true);
  assert.equal(s.location,'west2');
  s.phase.freeMovement=true;
  assert.equal(movementDuration(s,'travel',rules),0);
 }
});
