import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {receive,bulkSaleQuote,sellBulk} from '../economy.mjs';

test('bulk sale preserves each merchant premium and excludes supplies, tools, and furnishings',()=>{
 const state={...fresh(),era:'past',location:'209',inside:true};
 receive(state,'salvaged-comic',2);receive(state,'guitar');receive(state,'tools');receive(state,'food');receive(state,'heater');
 const quote=bulkSaleQuote(state);
 assert.equal(quote.units.length,2);
 assert.equal(quote.total,10000);
 assert.match(sellBulk(state,quote),/Sold 2 valuables for \$100/);
 assert.equal(state.cash,10000);
 assert.deepEqual(state.inventory.map(entry=>entry.id),['guitar','tools','food','heater']);
 assert.match(sellBulk(state,quote),/changed/);
 assert.equal(state.cash,10000);
});

test('changing inventory or merchant invalidates the bulk confirmation atomically',()=>{
 const state={...fresh(),era:'past',location:'107',inside:true};
 receive(state,'salvaged-comic');state.inventory[0].offer=5600;
 const quote=bulkSaleQuote(state);
 assert.equal(quote.total,4000);
 receive(state,'salvaged-comic');
 assert.match(sellBulk(state,quote),/changed/);
 assert.equal(state.cash,0);
 assert.equal(state.inventory.length,2);
});
