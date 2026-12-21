const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
for(const [width,height,touch] of [[1366,900,false],[820,1180,true]]){let page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch}),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://lastlanternworkshop.com/**',async route=>{let u=new URL(route.request().url());let p=path.join(process.cwd(),u.pathname);if(u.pathname.endsWith('/'))p=path.join(p,'index.html');if(!fs.existsSync(p))return route.abort();return route.fulfill({path:p,contentType:p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'text/html'});});
await page.addInitScript(()=>{window.media=[];let A=window.Audio;window.Audio=function(...args){let a=new A(...args);window.media.push(a);return a};});
await page.goto('https://lastlanternworkshop.com/reading/8f3ca47d9b6e/');const click=async locator=>touch?locator.tap():locator.click();
await click(page.getByRole('button',{name:'Begin Bedtime Story'}));await page.waitForFunction(()=>media.some(a=>a.src.includes('-title.mp3')&&a.currentTime>0&&!a.paused),undefined,{timeout:20000});
await click(page.getByText('Listening settings',{exact:true}));await page.getByLabel('Background atmosphere').selectOption('strings');
await page.waitForFunction(()=>media.some(a=>a.src.includes('wintermere-strings.mp3')&&a.currentTime>0&&!a.paused),undefined,{timeout:20000});
await page.waitForFunction(()=>media.some(a=>a.src.includes('C01-P01.mp3')&&a.currentTime>0&&!a.paused),undefined,{timeout:20000});
await page.getByLabel('Sleep timer').selectOption('15');await click(page.getByRole('button',{name:'Pause',exact:true}));assert(await page.evaluate(()=>media.filter(a=>a.src.includes('wintermere-strings.mp3')||a.src.includes('C01-P01.mp3')).every(a=>a.paused)));
await click(page.getByRole('button',{name:'Play',exact:true}));await page.waitForFunction(()=>media.some(a=>a.src.includes('wintermere-strings.mp3')&&!a.paused)&&media.some(a=>a.src.includes('C01-P01.mp3')&&!a.paused),undefined,{timeout:10000});
await page.evaluate(()=>{const original=Date.now;Date.now=()=>original()+899000;window.dispatchEvent(new Event('focus'));});await page.waitForTimeout(1100);await page.evaluate(()=>{const original=Date.now;Date.now=()=>original()+2000;window.dispatchEvent(new Event('focus'));});
await page.getByText('Sleep timer ended. Press Play to resume.').waitFor();assert(await page.evaluate(()=>media.every(a=>a.paused)));
await click(page.getByRole('button',{name:'← Book cover'}));assert(await page.evaluate(()=>media.every(a=>a.paused)));assert.deepEqual(errors,[]);console.log('REAL DUAL STREAM',width,'passed title, story, background, pause, resume, expiry, exit');await page.close();}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
