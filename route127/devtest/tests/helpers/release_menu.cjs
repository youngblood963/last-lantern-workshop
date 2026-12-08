/* Real offline DEVTEST engine, with DOM features used by menu overlays. */
const create=require('./release_dom.cjs');
const walk=n=>[n,...(n.children||[]).flatMap(walk)];
module.exports=function(){
 const game=create(),{run,ctx,ids}=game,E=ids.screen.constructor;
 E.prototype.querySelectorAll=function(selector){
  if(selector.startsWith(':scope > '))return this.children.filter(child=>child.matches(selector.slice(9)));
  return walk(this).slice(1).filter(node=>node.matches(selector));
 };
 E.prototype.querySelector=function(s){return this.querySelectorAll(s)[0]||null;};
 Object.defineProperty(E.prototype,'options',{get(){return this.children;},configurable:true});
 ctx.window.removeEventListener=()=>{};ctx.fetch=()=>{throw Error('Public network disabled for isolated menu audit');};
 run(`globalThis.menuAuditMessages=[];const menuAuditAdd=add;add=function(text,...args){menuAuditMessages.push(String(text??''));return menuAuditAdd.call(this,text,...args)};
 const menuAuditImmediate=addImmediate;addImmediate=function(text,...args){menuAuditMessages.push(String(text??''));return menuAuditImmediate.call(this,text,...args)};
 `);
 const visible=node=>{for(let n=node;n;n=n.parentNode)if(n.hidden||n.style.display==='none'||n.tagName==='DIALOG'&&!n.open)return false;return true;};
 return {...game,walk,buttons:()=>walk(ctx.document.body).filter(n=>n.tagName==='BUTTON'&&!n.disabled&&visible(n))};
};
