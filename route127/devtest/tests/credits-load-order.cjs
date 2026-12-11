const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

for(const file of ['../stabilization.js','../../playtest/stabilization-release.js']){
 const source=fs.readFileSync(path.resolve(__dirname,file),'utf8');
 const beforeCredits=source.slice(0,source.indexOf('const r5OldInventory='));
 assert(beforeCredits.length>0);
 const sandbox={loadGame:()=>true};
 const assigned=/\bconst (r5\w+)\s*=\s*([A-Za-z]\w*)\s*;/g;
 for(const [, ,name] of beforeCredits.matchAll(assigned))if(!(name in sandbox))sandbox[name]=()=>{};
 vm.createContext(sandbox);
 // Reproduce a partial script initialization. Before the fix, the loader
 // wrapper survived this abort while its lexical credits binding did not.
 assert.throws(()=>vm.runInContext(beforeCredits+"\nthrow Error('fixture: startup interrupted');\n"+source.slice(beforeCredits.length),sandbox),/fixture: startup interrupted/);
 assert.equal(vm.runInContext("loadGame('auto')",sandbox),true,file);
}
console.log('PASS no loadGame credits dependency before stabilization initialization in PLAYTEST and DEVTEST');
