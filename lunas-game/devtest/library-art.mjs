import {LIB_WINDOWS,LIB_WITNESSES,LIB_SENTENCE,LIB_NOTE_WORDS} from './library.mjs';
export function paintLibrary(canvas,i,s){
 const c=canvas.getContext('2d'),W=960,H=600;
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}};
 const path=(pts,stroke,width=3,fill=null)=>{c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();}};
 const oval=(x,y,rx,ry,color,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);stops.forEach((v,j)=>g.addColorStop(j/(stops.length-1),v));return g;};
 const text=(str,x,y,size=18,color='#433c37',align='center')=>{c.fillStyle=color;c.font=size+'px Georgia, serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);};
 const glow=(x,y,r)=>{let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#efbc7477');g.addColorStop(1,'#efbc7400');oval(x,y,r,r,g);};
 const arch=(x,y,w,h,fill,stroke='#a99d81')=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=6;c.stroke();};
 const stone=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x+w,y+h,['#9c9583','#666e6e']),'#565f61');rect(x+2,y+2,w-4,3,'#c7b799');};
 const brass=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x+w,y+h,['#706449','#c1a677','#85734e']),'#564e3f');rect(x+5,y+5,w-10,h-10,'#e0d1b4','#827153');};
 const paper=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x,y+h,['#eee0bd','#cbb995']),'#968267');rect(x+5,y+5,w-10,h-10,'#e3d2ae','#b6a17e');};
 const role=id=>Object.keys(s.owners).find(w=>s.owners[w]===id)||'—';
 let seed=244+i*673;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const shelf=(x,y,w,h)=>{rect(x,y,w,h,'#4b4740','#90816c');for(let r=0;r<Math.floor(h/75);r++){let yy=y+r*75;for(let xx=x+8;xx<x+w-17;){let ww=10+rand()*13,hh=36+rand()*24;rect(xx,yy+68-hh,ww,hh,['#7d7967','#697e7a','#a18a68','#8c6761','#b5a580'][Math.floor(rand()*5)],'#4e5149');path([[xx+3,yy+68-hh+9],[xx+ww-3,yy+68-hh+9]],'#c4ab79',1);xx+=ww+4;}rect(x,yy+68,w,6,'#a28e6d');}};
 const floor=()=>{rect(0,365,W,235,grad(0,365,0,600,['#696f6b','#a29b8a']));for(let r=0;r<7;r++){let y=365+r*38;path([[0,y],[W,y]],'#656c65',1);for(let x=-65+(r%2)*56;x<W;x+=114)path([[x,y],[x-15,y+38]],'#656c65',1);}};
 const door=(x,y,w,h)=>{arch(x,y,w,h,s.accepted?'#dfc18a':'#59666a');if(s.accepted)glow(x+w/2,y+h/2,w*.8);else{for(let xx=x+13;xx<x+w-6;xx+=20)path([[xx,y+w/2],[xx,y+h]],'#8e9180',3);path([[x+7,y+h-32],[x+w-7,y+h-32]],'#a99875',5);}};
 const claim=(x,y,w,h,title,body,id)=>{paper(x,y,w,h);text(title,x+w/2,y+22,16);text(body,x+w/2,y+47,16);text(role(id),x+w/2,y+h-20,23,'#4a645c');};
 const badge=(x,y,w,title)=>{brass(x,y,w,73);text(title,x+w/2,y+20,16);text(s.accepted?'ACCEPTED':'AWAITING REVIEW',x+w/2,y+48,15,s.accepted?'#3e684e':'#7c654e');};
 rect(0,0,W,H,grad(0,0,0,H,['#393f48','#777d76','#b5a68c']));
 if(i===12){
  // A long stone gallery of real window exhibits, framed by shelves and a brass catalogue station.
  shelf(15,40,90,315);shelf(665,40,78,315);stone(106,23,18,344);stone(619,23,18,344);floor();
  for(let j=0;j<3;j++){let x=143+159*j,lit=LIB_WINDOWS[j].lit;arch(x,45,140,252,lit?'#e5c48a':'#4d636d');if(lit)glow(x+70,165,94);path([[x+70,100],[x+70,294]],'#8d846d',5);path([[x+3,193],[x+137,193]],'#8d846d',4);brass(x+57,238,24,15);text(''+(j+1),x+70,318,20,'#e7dcc5');text(lit?'LIT · LATCH':'DARK · LATCH',x+70,340,14,'#eadbc0');}
  door(761,325,169,239);badge(682,173,190,'CATALOG READER');
  claim(64,368,316,134,'CATALOG I','Windows are lit.', 'lightclaim');claim(417,368,316,134,'CATALOG II','Windows have latches.', 'latchclaim');
 }else if(i===13){
  // Chronograph at the center: the scene in its glass changes, not the archived observations.
  shelf(14,30,150,335);shelf(627,30,111,335);floor();
  stone(174,32,462,337);brass(206,55,395,271);
  let earlier=s.view==='then';rect(220,69,367,233,'#334c58','#796a53');arch(324,89,154,194,earlier?'#e0bb82':'#596967','#b1a987');if(earlier){path([[328,130],[374,151],[374,280],[328,282]],'#8d7452',4,'#a68a65');glow(422,173,85);}else{rect(331,171,137,108,'#64756e','#9e8f70');path([[339,220],[460,220]],'#ae946e',7);}
  text(earlier?'THEN · EARLIER':'NOW · PRESENT',404,312,20,'#3f443c');
  oval(240,338,13,13,'#a99164','#524b3d');oval(566,338,13,13,'#a99164','#524b3d');
  badge(690,232,195,'WITNESS SEAL');door(745,365,175,205);
  claim(39,388,300,143,'WITNESS I','The door is open.','openclaim');claim(372,388,298,143,'WITNESS II','The door is closed.','closedclaim');
 }else if(i===14){
  // Three museum cases: open glass, an inspectable shutter and a sealed opaque case.
  shelf(0,2,W,76);floor();
  for(let j=0;j<3;j++){let x=51+j*297;stone(x,115,262,196);brass(x+7,128,248,162);rect(x+17,139,228,139,'#435558','#8f917d');
   if(j===0){oval(x+131,223,45,28,'#ada998','#6a7c71');path([[x+23,144],[x+232,144],[x+232,267]],'#bbc6af',3);text('VISIBLE: STONE',x+131,293,15,'#ece0c6');}
   if(j===1){if(s.shutter){path([[x+27,145],[x+232,145],[x+232,165],[x+28,165]],'#a49270',3,'#c6b493');text('EMPTY',x+131,225,24,'#d8d1b9');}else{for(let k=0;k<8;k++)rect(x+20,140+k*16,222,14,'#b4a17c','#776b54');}text(s.shutter?'VISIBLE: EMPTY':s.observed?'RECORDED: EMPTY':'SHUTTER CLOSED',x+131,293,15,'#ece0c6');}
   if(j===2){rect(x+20,141,222,132,'#626367','#a29882');path([[x+34,154],[x+227,261],[x+227,154],[x+34,261]],'#b2a081',3);oval(x+131,207,24,24,'#905f55','#d0a27b');text('SEALED',x+131,207,12,'#f0d9ba');text('NO RECORD',x+131,293,15,'#ece0c6');}
   claim(x,324,262,122,'CLAIM '+String.fromCharCode(65+j),'A stone is inside.','claim'+String.fromCharCode(97+j));
  }
  badge(327,486,306,'EVIDENCE LEDGER');
 }else{
  // An intimate press chamber, paper, type and two untouched texts.
  shelf(0,24,145,327);shelf(817,24,143,327);stone(152,0,16,358);stone(792,0,16,358);floor();brass(239,35,482,73);
  text('PRESERVE THE TEXT',480,59,19);text('Quotation is not assertion.',480,85,16);
  paper(65,158,402,151);text('ORIGINAL INSCRIPTION',266,180,17);text('“'+LIB_SENTENCE+'”',266,224,25);text(role('paradox'),266,282,23,'#49665c');
  paper(495,158,402,151);text('MARGINAL NOTE',696,180,17);text('The inscription contains four words.',696,224,19);text(role('count'),696,282,23,'#49665c');
  // Hand press with iron screw and wooden platen; accepted edition rests nearby.
  stone(316,342,322,175);rect(335,338,31,192,'#7c6853','#4d4840');rect(588,338,31,192,'#7c6853','#4d4840');rect(332,335,290,27,'#9e8867','#645540');path([[477,335],[477,422]],'#4f5350',12);path([[414,357],[539,357]],'#bfa679',8);rect(386,420,181,19,'#9b8c6c','#635f4c');paper(400,458,154,26);text(s.accepted?'EDITION BOUND':'EDITION PRESS',477,508,16,'#e8d9b9');
  if(s.accepted){glow(773,477,140);paper(695,427,213,109);path([[801,430],[801,531]],'#ad9c7a',2);text('QUOTED',749,451,15);text('VERIFIED',857,451,15);text('Original',749,483,14);text('Four words',857,483,14);}
 }
}
