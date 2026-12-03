// Rewrite rendered artwork URLs in the staging copy, keeping source game code intact.
const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');

const property = node => node && node.type === 'MemberExpression'
 ? (node.computed ? node.property.value : node.property.name) : undefined;
const literal = node => node?.type === 'Literal' ? node.value : undefined;
const attributes = {href:'resolve', src:'resolve', srcset:'srcset', style:'css', poster:'resolve', 'xlink:href':'resolve'};
const style = new Set(['background', 'backgroundImage', 'background-image', 'maskImage', 'mask-image', 'content']);
const members = {...attributes, innerHTML:'html', outerHTML:'html', cssText:'css'};
const comparisons = new Set(['===','!==','==','!=']);

function rewrite(code, filename){
 const options={ecmaVersion:'latest',allowHashBang:true};
 let ast;
 try { ast=acorn.parse(code,{...options,sourceType:'script'}); }
 catch { ast=acorn.parse(code,{...options,sourceType:'module'}); }
 const wraps=new Map();
 function wrap(node,method){
  if(!node||!method||node.type==='SpreadElement')return;
  const expression=code.slice(node.start,node.end);
  if(/\bLastLanternArtwork\b/.test(expression)||expression.startsWith('blob:'))return;
  wraps.set(node.start+':'+node.end,{start:node.start,end:node.end,method});
 }
 function inspect(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='AssignmentExpression'&&node.operator==='='){
   const name=property(node.left);
   wrap(node.right,Object.hasOwn(members,name)?members[name]:style.has(name)?'css':undefined);
   if(name==='textContent'&&/\burl\s*\(/i.test(code.slice(node.right.start,node.right.end)))wrap(node.right,'css');
  }else if(node.type==='Property'&&!node.shorthand&&!node.method&&node.kind==='init'){
   const name=node.computed?literal(node.key):node.key.name??literal(node.key);
   if(style.has(name))wrap(node.value,'css');
   if(name==='href')wrap(node.value,'resolve');
  }else if(node.type==='CallExpression'){
   const name=property(node.callee);
   const attr=literal(node.arguments[0]);
   if(name==='setAttribute'&&Object.hasOwn(attributes,attr))wrap(node.arguments[1],attributes[attr]);
   if(name==='setAttributeNS'&&['href','xlink:href'].includes(literal(node.arguments[1])))wrap(node.arguments[2],'resolve');
   if(name==='setProperty'&&style.has(attr))wrap(node.arguments[1],'css');
   if(['insertRule','replaceSync'].includes(name))wrap(node.arguments[0],'css');
   if(name==='insertAdjacentHTML')wrap(node.arguments[1],'html');
   if(['write','writeln'].includes(name)&&node.callee.object.name==='document')
    node.arguments.forEach(arg=>wrap(arg,'html'));
  }else if(node.type==='BinaryExpression'&&comparisons.has(node.operator)){
   const src=side=>property(side)==='src'||(side.type==='CallExpression'&&property(side.callee)==='getAttribute'&&literal(side.arguments[0])==='src');
   if(src(node.left)&&!src(node.right))wrap(node.right,'resolve');
   if(src(node.right)&&!src(node.left))wrap(node.left,'resolve');
  }
  for(const value of Object.values(node)){
   if(Array.isArray(value))value.forEach(inspect);
   else if(value&&typeof value==='object'&&value.type)inspect(value);
  }
 }
 inspect(ast);
 const edits=[...wraps.values()].flatMap(({start,end,method})=>[
  {at:start,other:end,opening:true,insert:'(globalThis.LastLanternArtwork?.'+method+' || (value=>value))(('},
  {at:end,other:start,opening:false,insert:'))'}
 ]);
 edits.sort((a,b)=>a.at-b.at||Number(a.opening)-Number(b.opening)||b.other-a.other);
 let output='', last=0;
 for(const edit of edits){output+=code.slice(last,edit.at)+edit.insert;last=edit.at;}
 output+=code.slice(last);
 if(edits.length){
  try{acorn.parse(output,{...options,sourceType:ast.sourceType});}
  catch(error){throw new Error(filename+': '+error.message);}
 }
 return {output,count:wraps.size};
}

function scripts(file,source){
 let count=0;
 const output=source.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script\s*>)/gi,(whole,tag,code,end)=>{
  const match=tag.match(/\btype\s*=\s*["']([^"']+)/i);
  if(/\bsrc\s*=/i.test(tag)||match&&!/^(?:module|(?:text|application)\/javascript)$/i.test(match[1]))return whole;
  const result=rewrite(code,file);
  count+=result.count;
  return tag+result.output+end;
 });
 return {output,count};
}

if(require.main===module){
 const root=process.argv[2];
 let sinks=0, files=0;
 for(const name of fs.readdirSync(root,{recursive:true})){
  const file=path.join(root,name);
  if(!/\.(?:m?js|html)$/i.test(name)||!fs.statSync(file).isFile())continue;
  // The core scene loader needs its explicit optimized-variant fallback.
  if(/(?:^|\/)graphics\.js$/.test(name))continue;
  const source=fs.readFileSync(file,'utf8');
  const result=name.endsWith('.html')?scripts(file,source):rewrite(source,file);
  if(result.count){fs.writeFileSync(file,result.output);sinks+=result.count;files++;}
 }
 console.log(`Resolved ${sinks} dynamic artwork sinks in ${files} staged files.`);
}
module.exports={rewrite,scripts};
