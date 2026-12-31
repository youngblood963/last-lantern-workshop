const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const roster=JSON.parse(html.match(/const expansionCatalog=(\[[^\n]+\]);/)[1]);
const dir=path.join(__dirname,'../merchandise-new');
assert.equal(roster.length,82);
const missing=roster.filter(g=>!fs.existsSync(path.join(dir,g.id+'.webp'))).map(g=>g.id);
assert.deepEqual(missing,[],'Every new merchandise item needs its individually generated transparent sprite');
for(const g of roster){
 const b=fs.readFileSync(path.join(dir,g.id+'.webp'));
 assert.equal(b.toString('ascii',0,4),'RIFF',g.id);assert.equal(b.toString('ascii',8,12),'WEBP',g.id);
 assert.equal(b.toString('ascii',12,16),'VP8X',g.id);assert.ok(b[20]&0x10,g.id+' alpha flag required');
 const w=b.readUIntLE(24,3)+1,h=b.readUIntLE(27,3)+1;
 assert.equal(w,512,g.id);assert.equal(h,512,g.id);
}
console.log('PASS all 82 individual transparent sprite files');
