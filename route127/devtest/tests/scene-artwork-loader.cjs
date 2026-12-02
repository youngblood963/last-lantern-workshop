const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

async function check(build){
 const source=fs.readFileSync(path.resolve(__dirname,'../..',build,'graphics.js'),'utf8');
 const start=source.indexOf('function createSceneArtworkLoader');
 const end=source.indexOf('const GraphicalUI=',start);
 const requests=[];
 const figure={hidden:false,append(node){node.parentNode=this;}};
 const document={baseURI:'https://example.test/',createElement(){
  return {style:{},setAttribute(){},remove(){this.parentNode=null;}};
 }};
 class Image {
  set src(value){this.url=value;requests.push(this);}
  removeAttribute(name){assert.equal(name,'src');this.aborted=true;}
 }
 let layouts=0;
 const ui={element:{figure,frame:{hidden:false}},scheduleArtwork(){layouts++;}};
 const context=vm.createContext({URL,Date,Image,document,ROUTE127_ASSET_BASE:document.baseURI,ui,setTimeout,clearTimeout});
 const loader=vm.runInContext(source.slice(start,end)+'createSceneArtworkLoader(ui)',context);
 const render=async(...urls)=>{
  loader.begin();
  const result=urls.map(url=>loader.request(url));
  await Promise.resolve();
  return result;
 };
 assert.equal(loader.request('/probe.png'),false);
 assert.equal(requests.length,0,'out-of-frame model reads must not load art');
 loader.begin();loader.request('/discarded.png');
 await render('/first.png','/first.png');
 assert.equal(requests.length,1,'only the latest frame and unique URLs are started');
 const old=requests[0],staleLoad=old.onload;
 await render('/current.png');
 assert.equal(old.aborted,true);
 staleLoad();
 assert.equal(layouts,0,'obsolete completions must not request a redraw');
 const current=requests[1];
 current.onload();
 assert.equal(layouts,1);
 await render('/second.png');
 assert.deepEqual(await render('/current.png'),[true]);
 assert.equal(requests.length,3,'a loaded asset survives visits to other scenes');
 await render('/missing.png');
 requests.at(-1).onerror();
 await render('/current.png');
 await render('/missing.png');
 assert.equal(requests.filter(image=>image.url.endsWith('/missing.png')).length,2);
 await render();
 console.log('PASS '+build+' artwork dependency deduplication, cancellation, stale callbacks, cache and failed-asset retry');
}
(async()=>{for(const build of ['devtest','playtest'])await check(build);})()
 .catch(error=>{console.error(error);process.exitCode=1;});
