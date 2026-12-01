const assert = require('node:assert/strict');
const {run} = require('./helpers/devtest.cjs')();

const result = JSON.parse(run(`JSON.stringify((()=>{
 const layouts=new Set(), depths=new Set();
 let successfulShifts=0;
 function walk(board,start){
  const distance=new Map([[start,0]]),queue=[start];
  for(const i of queue)for(const n of [i-13,i+13,i%13?i-1:-1,i%13<12?i+1:-1]){
   if(board[n]!=='.'||distance.has(n))continue;
   queue.push(n);distance.set(n,distance.get(i)+1);
  }
  return distance;
 }
 for(let seed=1;seed<=300;seed++){
  let state=seed;
  const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const q=SunkenChapel.makeDive({},rng),dist=walk(q.board,q.entrance);
  layouts.add(q.board.join(''));
  depths.add(dist.get(q.box));
  if(q.board.length!==169||dist.get(q.box)<20||dist.get(q.box)>25||
    q.bubbles.length<4||q.bubbles.length>6||new Set(q.bubbles).size!==q.bubbles.length||
    !q.bubbles.every(cell=>dist.get(cell)>=4&&cell!==q.box))throw Error('Invalid generated maze');
  for(let shifts=0;shifts<5;shifts++){
   q.position=[...walk(q.board,q.entrance).keys()][Math.floor(rng()*dist.size)]??q.entrance;
   const proposal=SunkenChapel.proposeCollapse(q,rng);
   if(!proposal)continue;
   successfulShifts++;
   const after=walk(proposal.board,q.entrance);
   if(![q.position,q.box,...q.bubbles].every(cell=>after.has(cell))||
     after.size!==proposal.board.filter(tile=>tile==='.').length)throw Error('Disconnected collapse');
   q.board=proposal.board;
  }
 }
 return {layouts:layouts.size,depths:[...depths].sort(),successfulShifts};
})())`));
assert.ok(result.layouts>=295);
assert.deepEqual(result.depths,[20,21,22,23,24,25]);
assert.ok(result.successfulShifts>250);
assert.equal(run('SunkenChapel.makeDive({pump:true}).air'),30);
assert.equal(run('SunkenChapel.makeDive({rope:true}).air'),20);
console.log('PASS Sunken Chapel procedural generation and collapse safety',result);
