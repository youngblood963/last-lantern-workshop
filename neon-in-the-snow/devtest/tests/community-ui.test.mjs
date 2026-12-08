import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {receive} from '../economy.mjs';
import {phase} from '../campaign.mjs';
import {panels} from '../community-ui.mjs';

test('Community Resources pools installed capacity globally and preserves stored supplies', () => {
 const state = {...fresh(), intro:12, location:'food'};
 phase(state).rooms['101'] = {done:{light:true}, installed:{heater:3}};
 receive(state,'food',7);
 receive(state,'water',8);
 const root = {children:[]};
 const text = (parent,value,tag='p') => {
  const child = {value,tag,children:[]};
  parent.children.push(child);
  return child;
 };
 const ui = panels({getState:()=>state,text,openPanel:()=>root});
 ui.resources();
 const rows = root.children.find(node=>node.tag==='table').children.slice(1);
 const data = Object.fromEntries(rows.map(row=>{
  const [name,...values] = row.children.map(cell=>cell.value);
  return [name,values];
 }));
 assert.deepEqual(data.Food,['7','0','—','Met · +7 spare']);
 assert.deepEqual(data.Water,['8','0','—','Met · +8 spare']);
 assert.deepEqual(data.Warmth,['4','0','—','Met · +4 spare']);
 assert.deepEqual(data.Security,['0','0','—','Met']);
 assert.ok(root.children.some(node=>node.value.includes('count across the whole community')));
});

test('Community removes Housing assignments and residents show no assigned room',()=>{
 const state=fresh();
 phase(state).workers.Frank={name:'Frank',profession:'Electrician',room:'101',shortages:{}};
 const root={children:[]},text=(parent,value,tag='p')=>{
  const child={value,tag,children:[]};parent.children.push(child);return child;
 };
 const button=(label,action,parent)=>{
  const child={value:label,tag:'button',action,children:[]};parent.children.push(child);return child;
 };
 const ui=panels({getState:()=>state,text,button,openPanel:()=>root});
 ui.community();
 assert.ok(!root.children.some(child=>child.value==='Housing'));
 root.children=[];
 ui.community('Residents');
 assert.ok(root.children.some(child=>child.value==='Frank · Electrician'));
 assert.ok(!root.children.some(child=>String(child.value).includes('101')));
 assert.ok(!root.children.some(child=>child.tag==='select'));
});

test('cleaning panels omit lighting and restroom repair details',()=>{
 const state=fresh();
 let entries;
 const render=(parent,value)=>{parent.push(value);return {};};
 const ui=panels({getState:()=>state,text:render,button:(value,action,parent)=>render(parent,value),openPanel:()=>entries=[]});
 for(const id of ['atrium','restrooms1','101']){
  ui.room(id);
  assert.ok(entries.includes('0 RP'));
  assert.ok(entries.some(value=>/debris/i.test(value)));
  assert.ok(entries.every(value=>!/lighting|lights installed|plumbing|fixtures|Completion benefit/i.test(value)));
 }
 phase(state).rooms.atrium={done:{debris:true,garbage:true,graffiti:true,sanitize:true},bulbsInstalled:3};
 ui.room('atrium');
 assert.deepEqual(entries.filter(value=>/lights installed/.test(value)),['Lighting restoration · 3/8 lights installed']);
});

test('completed Fountain and Central Generator open their infrastructure panels',()=>{
 const state=fresh();
 phase(state).majorProjects={'grand-fountain':{completed:true},'central-generator':{completed:true}};
 phase(state).generators={loadingDocks:{enabled:true}};
 phase(state).rooms.atrium={done:{electrical:true},installed:{}};
 let body;
 const ui=panels({getState:()=>state,text:(rows,value)=>rows.push(value),openPanel:title=>body=[title]});

 ui.locationFunction('fountain');
 assert.equal(body[0],'Grand Fountain Waterworks');
 assert.ok(body.includes('Waterworks · Waiting for central power'));
 ui.locationFunction('docks');
 assert.equal(body[0],'Central Generator');
 assert.ok(body.includes('Mall-wide power · Fuel required'));

 receive(state,'fuel',1);
 ui.locationFunction('fountain');
 assert.ok(body.includes('Waterworks · +25 Water/day · +2 Happiness'));
 ui.locationFunction('docks');
 assert.ok(body.includes('Mall-wide power · Operational'));
});
