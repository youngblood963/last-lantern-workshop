/* Each checkpoint practice tab uses disposable in-memory storage. */
(()=>{
'use strict';
if(!new URL(location.href).searchParams.has('dominionFixture'))return;
function memoryStorage(){
 const entries=new Map();
 return {
  get length(){return entries.size;},
  key:index=>[...entries.keys()][index]??null,
  getItem:key=>entries.get(String(key))??null,
  setItem:(key,value)=>{entries.set(String(key),String(value));},
  removeItem:key=>{entries.delete(String(key));},
  clear:()=>entries.clear()
 };
}
Object.defineProperties(window,{
 localStorage:{value:memoryStorage(),configurable:true},
 sessionStorage:{value:memoryStorage(),configurable:true}
});
})();
