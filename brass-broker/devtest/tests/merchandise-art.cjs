const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const roster=['expansionCatalog','grandExpansionOrdinary','grandExpansionRestorations'].flatMap(k=>JSON.parse(html.match(new RegExp('const '+k+'=(\\[[^\\n]+\\]);'))[1]));
const dir=path.join(__dirname,'../merchandise-new');
assert.equal(roster.length,126);
const missing=roster.filter(g=>!fs.existsSync(path.join(dir,g.id+'.webp'))).map(g=>g.id);
assert.deepEqual(missing,[],'Every new merchandise item needs its individually generated transparent sprite');
for(const g of roster){
 const b=fs.readFileSync(path.join(dir,g.id+'.webp'));
 assert.equal(b.toString('ascii',0,4),'RIFF',g.id);assert.equal(b.toString('ascii',8,12),'WEBP',g.id);
 const format=b.toString('ascii',12,16);
 let w,h;
 if(format==='VP8X'){
  assert.ok(b[20]&0x10,g.id+' alpha flag required');
  w=b.readUIntLE(24,3)+1;h=b.readUIntLE(27,3)+1;
 }else{
  // WebP lossless bitstream includes dimensions and alpha in its own header.
  assert.equal(format,'VP8L',g.id);assert.equal(b[20],0x2f,g.id);
  const bits=b.readUInt32LE(21);
  assert.ok(bits&0x10000000,g.id+' lossless alpha flag required');
  w=(bits&0x3fff)+1;h=((bits>>>14)&0x3fff)+1;
 }
 assert.equal(w,512,g.id);assert.equal(h,512,g.id);
}
console.log('PASS all 126 individual transparent sprite files');
