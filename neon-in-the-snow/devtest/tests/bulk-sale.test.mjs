import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {receive,bulkSaleQuote,sellBulk,salvageListings,sellQuantity} from '../economy.mjs';

test('bulk sale preserves each merchant premium and excludes supplies, tools, and furnishings',()=>{
 const state={...fresh(),era:'past',location:'209',inside:true};
 receive(state,'salvaged-comic',2);receive(state,'guitar');receive(state,'tools');receive(state,'food');receive(state,'heater');
 const quote=bulkSaleQuote(state);
 assert.equal(quote.units.length,2);
 assert.equal(quote.total,2300);
 assert.match(sellBulk(state,quote),/Sold 2 valuables for \$23/);
 assert.equal(state.cash,2300);
 assert.deepEqual(state.inventory.map(entry=>entry.id),['guitar','tools','food','heater']);
 assert.match(sellBulk(state,quote),/changed/);
 assert.equal(state.cash,2300);
});

test('changing inventory or merchant invalidates the bulk confirmation atomically',()=>{
 const state={...fresh(),era:'past',location:'107',inside:true};
 receive(state,'salvaged-comic');state.inventory[0].offer=5600;
 const quote=bulkSaleQuote(state);
 assert.equal(quote.total,900);
 receive(state,'salvaged-comic');
 assert.match(sellBulk(state,quote),/changed/);
 assert.equal(state.cash,0);
 assert.equal(state.inventory.length,2);
});

test('quantity sales settle standard prices, accept only merchant-eligible salvage, and reject oversells',()=>{
 const state={...fresh(),era:'past',location:'206',inside:true};
 receive(state,'signed-card',3);receive(state,'gold-pocket-watch');
 const grouped=salvageListings(state);
 assert.deepEqual(grouped.map(row=>[row.item.id,row.entries.length,row.unitValue]),[['signed-card',3,16900]]);
 assert.match(sellQuantity(state,'signed-card',4),/no longer available/);
 assert.equal(state.cash,0);
 assert.match(sellQuantity(state,'signed-card',2),/\$338/);
 assert.equal(salvageListings(state)[0].entries.length,1);
 state.location='107';
 const survivor=salvageListings(state).find(row=>row.item.id==='signed-card').entries[0];
 survivor.offer=20000;
 assert.match(sellQuantity(state,'signed-card',1),/\$135/);
 assert.deepEqual(state.inventory.map(entry=>entry.id),['gold-pocket-watch']);
});
