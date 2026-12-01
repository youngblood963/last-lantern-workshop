const assert = require('node:assert/strict');
const {run} = require('./helpers/devtest.cjs')();

const dives = JSON.parse(run(`JSON.stringify(Array.from({length:128},(_,seed)=>{
 let bit=0;
 return SunkenChapel.makeDive({},()=>seed&(1<<bit++)?0:1);
}))`));
const layouts = new Set();
for (const dive of dives) {
    const {board, entrance, box} = dive;
    assert.equal(board.length, 81);
    assert.equal(board[entrance], '.');
    assert.equal(board[box], '.');
    assert.equal(dive.air, 20);
    assert.equal(dive.deadline, undefined);
    layouts.add(board.join(''));

    const distance = new Map([[entrance, 0]]);
    const queue = [entrance];
    for (const i of queue) {
        const neighbors = [i - 9, i + 9];
        if (i % 9 > 0) neighbors.push(i - 1);
        if (i % 9 < 8) neighbors.push(i + 1);
        for (const neighbor of neighbors) {
            if (board[neighbor] !== '.' || distance.has(neighbor)) continue;
            distance.set(neighbor, distance.get(i) + 1);
            queue.push(neighbor);
        }
    }
    assert.equal(distance.get(box), 5, 'Every layout has a ten-move round trip');
}
assert.equal(layouts.size, 128);
assert.equal(run('SunkenChapel.makeDive({pump:true}).air'), 30);
assert.equal(run('SunkenChapel.makeDive({rope:true}).air'), 20);
console.log('PASS Sunken Chapel: all 128 layout variants, ten-move round trips, and preparation allowances');
