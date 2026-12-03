const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {rewrite,scripts}=require('./compile-sinks.cjs');

test('dynamic image, CSS and HTML sinks run the resolver without evaluating a source twice',()=>{
 const code=`const node={style:{},setAttribute(name,value){this[name]=value}};
 let calls=0;
 const artwork=()=>{calls++;return 'a.png'};
 node.src=artwork();
 node.style.backgroundImage='url("b.png")';
 node.style.textContent='img{background:url(tile.png)}';
 node.innerHTML='<img src="c.png">';
 node.setAttribute('srcset','d.png 2x');
 const same=node.src==='a.png';
 result={node,calls,same};`;
 const context={LastLanternArtwork:{resolve:v=>'R:'+v,css:v=>'C:'+v,html:v=>'H:'+v,srcset:v=>'S:'+v}};
 vm.runInNewContext(rewrite(code,'test').output,context);
 assert.equal(context.result.calls,1);
 assert.equal(context.result.same,true);
 assert.equal(context.result.node.src,'R:a.png');
 assert.equal(context.result.node.style.backgroundImage,'C:url("b.png")');
 assert.equal(context.result.node.style.textContent,'C:img{background:url(tile.png)}');
 assert.equal(context.result.node.innerHTML,'H:<img src="c.png">');
 assert.equal(context.result.node.srcset,'S:d.png 2x');
});
test('inline script is compiled and JSON or external scripts pass through',()=>{
 const source='<script type="application/json">{"src":"a"}</script><script src="a.js"></script><script>x.src=p;</script>';
 const result=scripts('index.html',source);
 assert.equal(result.count,1);
 assert.match(result.output,/<script>x.src=\(globalThis.LastLanternArtwork\?\.resolve/);
 assert.ok(result.output.startsWith(source.split('<script>x')[0]));
});
