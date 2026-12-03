import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {receive} from '../economy.mjs';
import {phase} from '../campaign.mjs';
import {panels} from '../community-ui.mjs';

test('Community Resources counts usable room capacity and preserves stored supplies', () => {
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
 assert.deepEqual(data.Food,['7','1','—','Met · +6 spare']);
 assert.deepEqual(data.Water,['8','1','—','Met · +7 spare']);
 assert.deepEqual(data.Warmth,['1','1','—','Met']);
 assert.deepEqual(data.Security,['0','1','—','Shortfall 1']);
 assert.ok(root.children.some(node=>node.value.includes('capacity in occupied rooms')));
});
