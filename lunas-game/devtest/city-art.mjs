import {MASTER_HOUR,SYMBOLS} from './city.mjs';
import {has} from './engine.mjs';
export function paintCity(canvas,i,s){
 const c=canvas.getContext('2d'),W=960,H=600;
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}};
 const path=(pts,stroke,width=3,fill=null)=>{c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}};
 const oval=(x,y,rx,ry,color,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);stops.forEach((v,j)=>g.addColorStop(j/(stops.length-1),v));return g;};
 const text=(str,x,y,size=16,color='#37463f',align='center')=>{c.fillStyle=color;c.font=size+'px Georgia, serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);};
 let seed=122+i*97;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const arch=(x,y,w,h,fill,stroke='#a7a38d')=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=6;c.stroke();};
 const stone=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x,y+h,['#c1b9a3','#92968a']),'#788076');rect(x+2,y+2,w-4,3,'#ded1b6');};
 const glow=(x,y,r)=>{let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#ffdf9caa');g.addColorStop(1,'#ffdf9c00');oval(x,y,r,r,g);};
 const window=(x,y,w,h,lit)=>{arch(x,y,w,h,lit?'#e9ca8d':'#50666d');path([[x+w/2,y+15],[x+w/2,y+h]],'#6e6d5c',4);path([[x,y+h*.62],[x+w,y+h*.62]],'#6e6d5c',4);if(lit)glow(x+w/2,y+h*.6,w*1.2);};
 const cobbles=(y=360)=>{rect(0,y,W,H-y,grad(0,y,0,H,['#a3a699','#858d82']));for(let r=0;r<12;r++){let yy=y+r*(H-y)/12;for(let x=-45+(r%2)*32;x<W;x+=67){let ww=55+rand()*10;rect(x,yy,ww,(H-y)/12-3,['#adae9e','#9da297','#919b92','#c1b7a1'][Math.floor(rand()*4)],'#77887f66');}}};
 const facade=(x,y,w,h,color,lit)=>{rect(x,y,w,h,color,'#7b8278');path([[x-12,y],[x+w/2,y-58],[x+w+12,y]],'#65706d',2,'#6d7e80');for(let a=x+18;a<x+w-30;a+=52){window(a,y+30,30,58,lit&&rand()>.30);window(a,y+114,30,50,false);}for(let r=y+88;r<y+h;r+=53)path([[x,r],[x+w,r]],'#b0b2a266',3);};
 const brass=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x+w,y+h,['#8c7951','#dbbd7d','#938153']),'#6c644b');rect(x+5,y+5,w-10,h-10,'#e1d2a5','#7b6f50');};
 const paper=(x,y,w,h)=>{rect(x,y,w,h,'#e9d9b3','#8f866f');for(let j=0;j<3;j++)path([[x+6,y+9+j*8],[x+w-8,y+8+j*8]],'#bbaa8980',1);};
 const icon=(name,x,y,r,col='#4d5e54')=>{
  if(name==='envelope'){rect(x-r,y-r*.55,r*2,r*1.1,'#e0d2ac',col);path([[x-r,y-r*.55],[x,y+r*.16],[x+r,y-r*.55]],col,2);}
  else if(name==='scale'){path([[x,y-r],[x,y+r],[x-r*.55,y+r],[x+r*.55,y+r]],col,3);path([[x-r,y-r*.45],[x+r,y-r*.45]],col,3);for(let k of [-1,1]){path([[x+k*r,y-r*.45],[x+k*r-r*.35,y+r*.25],[x+k*r+r*.35,y+r*.25],[x+k*r,y-r*.45]],col,2);oval(x+k*r,y+r*.25,r*.35,r*.14,'#b3a782',col);}}
  else{oval(x,y+r*.4,r,r*.36,'#89aba8',col);path([[x,y+r*.4],[x,y-r*.7]],col,3);path([[x-r*.7,y-r*.3],[x,y-r*.7],[x+r*.7,y-r*.3]],col,2);}
 };
 const clock=(x,y,r,hour,role)=>{oval(x,y,r+7,r+7,'#a68b58','#6b614b');oval(x,y,r,r,'#eadcba','#7b7258');for(let j=0;j<12;j++){let a=j*Math.PI/6-Math.PI/2;path([[x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9)],[x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2)]],'#596258',2);}let a=hour*Math.PI/6-Math.PI/2;path([[x,y],[x+Math.cos(a)*r*.64,y+Math.sin(a)*r*.64]],'#40594d',5);path([[x,y],[x,y-r*.84]],'#89744a',3);oval(x,y,5,5,'#9c8251');text(hour+':00',x,y+r*.5,15);if(role)text(role,x,y+r+18,13,'#473f2e');};
 rect(0,0,W,H,grad(0,0,0,H,['#627d86','#b3b4a0','#d5c5aa']));
 if(i===8){
  facade(0,88,180,300,'#b0b0a0',true);facade(180,112,180,270,'#b9ad93',true);facade(360,150,145,245,'#a7ad9f',false);facade(505,92,160,295,'#b5a68e',true);facade(665,70,295,320,'#b2b4a1',true);cobbles(370);
  arch(728,98,190,286,s.released?'#ead6a4':'#475b55');if(!s.released){for(let x=750;x<905;x+=22)path([[x,192],[x,380]],'#85958a',5);path([[746,305],[906,305]],'#a19d80',6);}
  oval(153,365,115,39,'#758a84','#536f68');oval(153,350,100,32,'#a0c2bb','#bfc8b1');stone(138,250,29,96);oval(152,248,41,12,'#a7b8a6','#617d75');for(let j=0;j<4;j++)path([[152,241],[120+j*25,276],[104+j*33,336]],'#d5e1c7',3);
  brass(131,96,249,113);text('CIVIC ROUTES',255,116,18);['envelope','scale','fountain'].forEach((k,j)=>icon(k,178+j*77,155,20));text('POST OFFICE ONLY TODAY',255,193,13);
  stone(330,279,160,202);brass(318,245,184,165);text('DIRECTORY',410,267,16);if(has(s,'directory','KEY')){['envelope','scale','fountain'].forEach((k,j)=>{icon(k,350,305+j*36,14);text(['Post Office','Civic Court','Market Square'][j],427,305+j*36,14);});}else{['envelope','scale','fountain'].forEach((k,j)=>icon(k,350+j*60,298,13));path([[328,321],[492,321]],'#9f966f',1);['Market Square','Post Office','Civic Court'].forEach((label,j)=>text(label,410,340+j*21,14));text('Unpaired',410,397,11);}
  stone(556,231,136,178);oval(624,245,55,55,'#b8a16d','#655f4c');const order=['envelope','scale','fountain'];order.forEach((k,j)=>{let a=j*Math.PI*2/3-Math.PI/2;icon(k,624+38*Math.cos(a),245+38*Math.sin(a),10);});let a=order.indexOf(s.selector)*Math.PI*2/3-Math.PI/2;path([[624,245],[624+44*Math.cos(a),245+44*Math.sin(a)]],'#4e6d59',5);text(SYMBOLS[s.selector],624,319,14);
  let gold=has(s,'key','KEY')?'#d6b46b':'#89978e';oval(561,444,15,15,'#b3a58b',gold);path([[571,454],[609,491],[622,479],[634,490]],gold,9);path([[561,429],[561,409]],'#645f4a',4);
 }else if(i===9){
  rect(0,0,W,H,grad(0,0,0,H,['#7f8d81','#c1b7a0','#998c72']));for(let x of [20,230,480,720]){stone(x,0,18,350);}
  for(let x of [44,280,505]){rect(x,40,182,230,'#675d4d','#a19274');for(let r=0;r<4;r++)for(let k=0;k<3;k++){let xx=x+10+k*56,yy=53+r*52;rect(xx,yy,47,42,'#474f46','#a09173');if(rand()>.45)paper(xx+5,yy+15,36,19);}}
  arch(744,39,185,300,s.yardOpen?'#e3cc9e':'#465b54');if(!s.yardOpen)for(let y=138;y<335;y+=35)path([[751,y],[921,y]],'#7b8a79',4);cobbles(354);
  brass(66,118,203,118);text('WORK REGISTER',167,140,17);text('Mapmaker → Clockkeeper',167,178,15);if(s.receipt)text('Exchange accepted',167,210,14,'#4c7058');
  path([[42,339],[654,339],[749,520],[12,520]],'#675b4c',4,'#917b5c');rect(12,520,737,20,'#665b4b');for(let x of [56,685])rect(x,540,20,58,'#615746');
  paper(69,356,190,111);text('Dear Clockkeeper,',163,382,14);text('The canal route is drawn.',163,407,13);text('— the Mapmaker',163,439,13);
  for(const [id,x,label] of [['mapmaker',319,'MAPMAKER'],['clockkeeper',509,'CLOCKKEEPER']]){paper(x,400,177,79);text(label,x+88,420,14);text(has(s,id,'FROM')?'FROM':has(s,id,'TO')?'TO':'—',x+88,451,22,'#405849');}
  brass(555,130,161,170);text('DISPATCH',635,157,16);rect(573,186,125,20,'#48564a');oval(635,247,23,26,s.receipt?'#d4ca88':'#687a6e','#7f7751');if(s.receipt){paper(713,434,106,62);text('ACCEPTED',766,447,15,'#4a7455');text('Receipt',766,475,14);}
  brass(802,193,53,38);oval(827,212,8,8,s.yardOpen?'#cddba1':'#6a796a');
 }else if(i===10){
  facade(0,65,195,295,'#b0b3a3',true);facade(760,92,200,270,'#afa994',true);rect(0,330,W,270,grad(0,330,0,600,['#779da3','#4c858e']));
  path([[0,350],[455,370],[505,600],[0,600]],null,0,'#b8b39a');path([[780,315],[960,310],[960,600],[858,600]],null,0,'#b4b29b');for(let j=0;j<70;j++){let x=480+rand()*370,y=350+rand()*244;path([[x,y],[x+23,y]],'#b2d1c999',2);}
  stone(58,79,174,254);clock(144,180,65,MASTER_HOUR,has(s,'master','REFERENCE')?'REFERENCE':has(s,'master','FOLLOWING')?'FOLLOWING':'');stone(307,139,140,232);clock(375,240,57,s.serviceHour,has(s,'service','REFERENCE')?'REFERENCE':has(s,'service','FOLLOWING')?'FOLLOWING':'');
  brass(61,360,210,102);text('BRIDGE SCHEDULE',165,379,16);text('Opening hour: 6:00',165,412,19);text('Both dials → interlock',165,440,13);
  stone(351,387,122,109);path([[412,456],[430,400]],'#655d48',9);oval(430,398,13,13,'#ae925b','#68654f');
  // Hinge, decking and chains show actual position.
  stone(456,390,70,108);stone(775,365,80,106);if(s.lowered){path([[490,412],[806,379],[850,436],[506,490]],'#576f60',5,'#9c9c7d');for(let j=0;j<9;j++)path([[502+j*34,415-j*3],[516+j*36,485-j*5]],'#63776a',3);path([[489,411],[806,377]],'#d8c7a2',6);}
  else{path([[492,456],[579,181],[625,187],[546,475]],'#657768',5,'#a8a990');for(let j=0;j<8;j++)path([[503+j*10,431-j*29],[551+j*9,444-j*29]],'#5d7064',4);path([[582,185],[806,368]],'#575d50',4);}
  stone(805,137,90,152);oval(846,187,32,32,'#9a855a','#655f49');for(let j=0;j<6;j++){let a=j*Math.PI/3;path([[846,187],[846+30*Math.cos(a),187+30*Math.sin(a)]],'#695c45',4);}text('RETURN',846,242,13);
 }else{
  rect(0,0,W,H,grad(0,0,0,H,['#57676a','#9d9a8b','#b9ad94']));window(28,28,126,188,false);window(804,28,126,188,s.registered);for(let x of [180,570]){stone(x,8,17,296);}
  // Shelves and writing desk.
  rect(210,49,349,195,'#746a58','#9e9178');for(let j=0;j<22;j++){let x=218+j*15;rect(x,74,11,120+rand()*22,['#8e8171','#6c8477','#b59c73','#948b76'][j%4],'#555d50');}
  cobbles(350);path([[40,320],[890,320],[956,550],[0,550]],'#6f6250',4,grad(0,320,0,550,['#a18b6d','#c4aa83']));rect(0,550,956,22,'#6d604b');
  brass(73,150,142,94);text('INDEX',144,168,18);text(has(s,'plaque','LEGIBLE')?'Civic records':'···· ·······',144,201,14);
  paper(58,419,170,58);text('Lamp maintenance',143,435,13);text('Edda · bell tower',143,456,12);paper(63,483,160,49);text('Garden delivery',143,496,13);text('Ivo · Moss Court',143,517,12);
  paper(270,153,233,115);text('MUNICIPAL REGISTER',386,172,17);let readable=has(s,'register','LEGIBLE');text(readable?'Edda — Bell Tower House':'···· ·· ···· ····· ·····',386,205,15);text(readable?'Ivo — Moss Court':'··· ·· ···· ·····',386,235,15);
  brass(566,63,286,103);text('REGISTRATION FRAME',709,84,17);text(s.registered?'VERIFIED CONNECTION':'Awaiting verification',709,125,15,s.registered?'#386844':'#675a40');if(s.registered)glow(710,103,115);
  for(const [id,x,word] of [['residentlabel',561,'RESIDENT'],['homelabel',725,'HOME']]){paper(x,195,145,64);text('Demonstration',x+72,210,12);text(has(s,id,word)?word:'—',x+72,236,16);}
  for(const [id,x,label,word] of [['edda',274,'EDDA','RESIDENT'],['ivo',418,'IVO','RESIDENT'],['bellhouse',565,'BELL TOWER','HOME'],['moss',748,'MOSS COURT','HOME']]){const w=id==='bellhouse'||id==='moss'?157:125;paper(x,398,w,76);text(label,x+w/2,417,15);text(has(s,id,word)?word:'—',x+w/2,447,14,'#4b7057');}
  if(s.registered){paper(612,507,221,61);text('Edda · Bell Tower House',722,524,14);text('RESTORED',722,551,16,'#42735c');}
 }
 let v=c.createRadialGradient(480,300,270,480,300,600);v.addColorStop(0,'#27393400');v.addColorStop(1,'#263a3d46');rect(0,0,W,H,v);
}
