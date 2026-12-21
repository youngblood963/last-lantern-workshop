const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),crypto=require('crypto');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});try{
for(const a of [
 ['https://bigsoundbank.com/campaign-at-night-4-s1880.html','wav','campaign-at-night-4.wav','fadf592cbf454e854c708673d0abcb916413a020b08598cd1860a62985e5add1'],
 ['https://bigsoundbank.com/field-cricket-s1020.html','flac','field-cricket.flac','20732c71e5e85a1274273dc704c70bbbb87d8938b85cb34f031b3b8b72441b6b']
]) {
const p=await b.newPage({acceptDownloads:true});
await p.goto(a[0],{waitUntil:'domcontentloaded',timeout:60000});
assert((await p.locator('main').innerText()).includes('CC0'));
await p.getByRole('combobox',{name:'Download'}).selectOption(a[1]);
const dl=p.waitForEvent('download',{timeout:120000});
await p.getByRole('button',{name:'Download',exact:true}).click();
const file=await dl;await file.saveAs('stage/audio/'+a[2]);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync('stage/audio/'+a[2])).digest('hex'),a[3]);console.log('EXACT VERIFIED SOURCE',a[2]); await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
