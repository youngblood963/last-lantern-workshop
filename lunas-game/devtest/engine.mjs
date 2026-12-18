export const OBJECTS = Object.freeze({
  gate: {name:'Iron Gate', words:['LOCKED','FRAGILE']},
  guard: {name:'Sleeping Guard', words:['SLEEPING','HEAVY','FLOATING']},
  statue: {name:'Stone Statue', words:['HEAVY','FLOATING','BURNING','FRAGILE']},
  brazier: {name:'Brazier', words:['BURNING','HEAVY','FLOATING','FRAGILE']},
  vase: {name:'Ceramic Vase', words:['FRAGILE','HEAVY','FLOATING','BURNING']},
  crystal: {name:'Enchanted Crystal', words:['FLOATING','LOCKED','HEAVY','FRAGILE','BURNING']}
});
export const ORIGINAL = Object.freeze({LOCKED:'gate',SLEEPING:'guard',HEAVY:'statue',BURNING:'brazier',FRAGILE:'vase',FLOATING:'crystal'});
export const WORDS = Object.keys(ORIGINAL);
export const descriptions = {
 LOCKED:'Fastened by an invisible seal.', SLEEPING:'At rest, unaware of the world.',
 HEAVY:'Weighted as though anchored to the earth.', BURNING:'Alive with magical flame.',
 FRAGILE:'Delicate; a lattice of fine cracks glimmers.', FLOATING:'Suspended in the air by magic.'
};
export function initial(){return {owners:{...ORIGINAL}, moved:false, escaped:false};}
export function has(s,id,w){return s.owners[w]===id;}
export function wordsAt(s,id){return WORDS.filter(w=>s.owners[w]===id);}
export function book(s){return wordsAt(s,null);}
export function blockage(s){return !s.moved && !has(s,'statue','FLOATING');}
export function canEscape(s){return !has(s,'gate','LOCKED') && !blockage(s);}
export function describe(s,id){
 const base={
 gate:has(s,'gate','LOCKED')?'The iron gate is sealed shut.':'The gate stands open to the road beyond.',
 guard:has(s,'guard','SLEEPING')?'The guard is peacefully asleep.':'The guard blinks awake, bewildered by the magic.',
 statue:s.moved?'The statue rests off the path.':has(s,'statue','FLOATING')?'The statue hovers above the passage.':'A stone figure stands squarely in the passage.',
 brazier:has(s,'brazier','BURNING')?'A warm flame dances in the bronze bowl.':'The bronze bowl is dark and cold.',
 vase:has(s,'vase','FRAGILE')?'The pottery looks exceptionally delicate.':'The pottery has a firm, smooth surface.',
 crystal:has(s,'crystal','FLOATING')?'The crystal hangs in the air.':'The crystal rests on its pedestal.'
 }[id];
 return base+' '+wordsAt(s,id).map(w=>descriptions[w]).join(' ');
}
export class Game {
 constructor(){this.state=initial();this.history=[];this.hintLevel=0;}
 act(action){
   const s=this.state, {type,id,word}=action;
   const fail=message=>({ok:false,message});
   if(s.escaped)return fail('The courtyard is complete. Undo or reset to experiment again.');
   const next={...s,owners:{...s.owners}};
   let message='';
   if(type==='extract'){
     if(!Object.hasOwn(OBJECTS,id)||!WORDS.includes(word)||s.owners[word]!==id)return fail('That word is not on this object.');
     next.owners[word]=null;message=word+' transferred to your book.';
   }else if(type==='apply'){
     if(!Object.hasOwn(OBJECTS,id)||!WORDS.includes(word)||s.owners[word]!==null)return fail('Choose a word held in your book first.');
     if(!OBJECTS[id].words.includes(word))return fail(word+' cannot take hold on the '+OBJECTS[id].name.toLowerCase()+'. It stays safely in your book.');
     next.owners[word]=id;message=word+' now belongs to the '+OBJECTS[id].name.toLowerCase()+'.';
   }else if(type==='move'){
     if(s.moved)return fail('The statue is already beside the path.');
     if(has(s,'statue','HEAVY')&&!has(s,'statue','FLOATING'))return fail('The statue will not budge.');
     next.moved=true;message='The statue rests beside the passage.';
   }else if(type==='exit'){
     if(has(s,'gate','LOCKED'))return fail('The gate will not open.');
     if(blockage(s))return fail('The passage is still obstructed.');
     next.escaped=true;message='You step beyond the courtyard. The way is yours!';
   }else return fail('Nothing changed.');
   this.history.push(s);this.state=next;return {ok:true,message};
 }
 undo(){if(!this.history.length)return {ok:false,message:'There is nothing to undo.'};this.state=this.history.pop();return {ok:true,message:'The last action has been reversed.'};}
 reset(){this.state=initial();this.history=[];this.hintLevel=0;this.hintKey=null;return {ok:true,message:'The courtyard is restored.'};}
 hint(){
   const s=this.state;
   if(s.escaped)return 'You have already escaped.';
   if(canEscape(s))return 'The passage is clear. Try walking through the gate.';
   const list=has(s,'gate','LOCKED')?[
    'Look carefully at the gate and the things around it.',
    'A word can be removed without assigning it to something else immediately.',
    'Inspect the gate and extract LOCKED into your book.'
   ]:[
    'The gate is not the only thing in your way. Observe the objects around the passage.',
    'Consider how weight and movement affect an object.',
    'Take HEAVY from the statue and try moving it aside, or give it FLOATING.'
   ];
   const key=has(s,'gate','LOCKED')?'gate':'path';
   if(this.hintKey!==key){this.hintKey=key;this.hintLevel=0;}
   return list[Math.min(this.hintLevel++,2)];
 }
}
