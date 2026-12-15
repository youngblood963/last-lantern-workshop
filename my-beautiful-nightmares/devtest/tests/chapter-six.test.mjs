import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castleLocations,castleStart,castleTravel,chapterSixRooms } from '../chapter-six.mjs';
test('all 17 castle scenes are reachable; every exit has a return route and in-bounds hotspot',()=>{
 assert.equal(Object.keys(chapterSixRooms).length,17);
 const seen=new Set(),todo=[castleStart];
 while(todo.length){const room=todo.shift();if(seen.has(room))continue;seen.add(room);
  for(const [destination,[direction,[x,y,w,h]]] of Object.entries(castleLocations[room].exits)){
   assert(castleLocations[destination].exits[room]);assert(['left','right','up','down'].includes(direction));
   assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100);
   assert.equal(castleTravel(room,destination),destination);todo.push(destination);
  }
 }
 assert.equal(seen.size,17);
 assert.equal(castleTravel(castleStart,'six-rooftop'),castleStart);
});
