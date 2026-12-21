const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),path=require('path');
const finals=require('./terminal-saves.json');
const server=http.createServer((req,res)=>{try{const file=path.join(__dirname,'app',req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});res.end(fs.readFileSync(file))}catch{res.writeHead(404);res.end()}});
(async()=>{if(!process.env.LIVE)await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});try{
for(const [width,height,rate] of [[1440,900,1],[390,844,4]]){const page=await b.newPage({viewport:{width,height}});const errs=[];page.on('pageerror',e=>errs.push(e.message));const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate});
if(process.env.LIVE){await page.goto('https://lastlanternworkshop.com/support.html');await page.locator('a[aria-label="p"]').click();await page.waitForURL('**/adventure-lab/**')}else await page.goto('http://127.0.0.1:'+server.address().port);
await page.selectOption('#packages',{label:'The Thirteenth Card'});
const detail=await page.evaluate(async()=>{const d=AdventurePackages[2];window.__realCreate=AdventureNarration.create;window.__NativeAudio=window.Audio;if(d.passages.length!==176||d.flags.length!==38||d.incomplete)throw Error('stale package');
const p10=d.passages.filter(p=>p.chapter==='C10');if(p10.length!==25)throw Error('chapter');
const arts=[...new Set(p10.map(p=>p.art))];await Promise.all(arts.map(async key=>{let i=new Image();i.src=d.assets[key].src;await i.decode();if(i.naturalWidth<1000)throw Error('art '+key)}));
await Promise.all(p10.map(p=>new Promise((resolve,reject)=>{let a=new Audio(),timer=setTimeout(()=>reject(Error('metadata timeout '+p.id)),60000);a.preload='metadata';a.onloadedmetadata=()=>{clearTimeout(timer);if(a.duration>1){a.removeAttribute('src');a.load();resolve()}else reject(Error('duration '+p.id))};a.onerror=()=>{clearTimeout(timer);reject(Error('audio '+p.id))};a.src=d.assets[p.narration].src})));
for(const id of ['C10-P01','C10-P03','C10-P04','C10-P06','C10-P07','C10-P08','C10-P18']){let p=d.passages.find(p=>p.id===id),a=new Audio(d.assets[p.narration].src);await a.play();await new Promise(r=>setTimeout(r,450));if(a.currentTime<=0)throw Error('sample '+id);a.pause()}
return {passages:d.passages.length,metadata:p10.length,art:arts.length,playbackSamples:7}});
for(const [id,state] of Object.entries(finals))for(const mode of ['reader','bedtime']){
const expected=await page.evaluate(({state,mode,id})=>{let d=AdventurePackages[2],E=AdventureEngine;app?.destroy();window.__mounted?.destroy();localStorage.clear();const store=E.storage(d,localStorage,mode);delete state.finished;delete state.chapterFinished;store.save(state);AdventureNarration.create=window.__realCreate;window.__actualEnding=null;window.Audio=function(src){let a=new window.__NativeAudio(src);if(String(src).includes(id+'.mp3'))window.__actualEnding=a;return a;};window.__mounted=(mode==='reader'?AdventureReader:AdventureBedtime).mount(document.querySelector('#reader'),d);return E.map(d).get(id).ending},{state,mode,id});
await page.getByRole('button',{name:mode==='reader'?'Continue Adventure':'Play',exact:true}).click();
await page.waitForFunction(()=>window.__actualEnding?.currentTime>0&&__actualEnding.readyState>=2,undefined,{timeout:30000});
assert(await page.evaluate(mode=>{let s=AdventureEngine.storage(AdventurePackages[2],localStorage,mode);return !s.load()?.finished&&!s.endings().length&&!s.completed()},mode));
await page.evaluate(()=>{__actualEnding.currentTime=__actualEnding.duration-.3});
await page.getByRole('button',{name:mode==='reader'?'Play Again':'Play again',exact:true}).waitFor({timeout:30000});
assert(await page.evaluate(({mode,expected,id})=>{const st=AdventureEngine.storage(AdventurePackages[2],localStorage,mode);return st.load().finished&&st.completed()===1&&st.endings().includes(expected.id)&&st.chapterCompletions().includes(id.slice(0,3))&&document.querySelector('#reader').textContent.includes(expected.title)},{mode,expected,id}));
await page.evaluate(mode=>{window.__mounted.destroy();window.__mounted=(mode==='reader'?AdventureReader:AdventureBedtime).mount(document.querySelector('#reader'),AdventurePackages[2]);if(mode==='reader')[...document.querySelectorAll('#reader button')].find(b=>b.textContent==='Continue Adventure').click()},mode);
assert(await page.evaluate(mode=>{let s=AdventureEngine.storage(AdventurePackages[2],localStorage,mode);return s.load().finished&&s.completed()===1&&s.endings().length===1},mode));
console.log('PASS',width,id,mode);
}assert.deepEqual(errs,[]);console.log(JSON.stringify({width,rate,...detail,realEndingEvents:12,saveResume:true,hiddenRoute:!!process.env.LIVE}));await page.close()}
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
