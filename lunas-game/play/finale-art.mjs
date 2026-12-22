import {FINALE_TEXT} from './finale.mjs';
/* Dawn landscape: one connected geography, drawn from the actual state. */
export function paintFinale(canvas,i,s){
 const c=canvas.getContext('2d'),W=960,H=600,role=(id,w)=>s.owners[w]===id;
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}};
 const line=(pts,stroke,width=3,fill=null)=>{c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();}};
 const oval=(x,y,rx,ry,color,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);stops.forEach((v,j)=>g.addColorStop(j/(stops.length-1),v));return g;};
 const text=(str,x,y,size=18,color='#43554f')=>{c.fillStyle=color;c.font=size+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);};
 const glow=(x,y,r)=>{let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#ffe6a4bb');g.addColorStop(1,'#ffe6a400');oval(x,y,r,r,g);};
 const stone=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x+w,y+h,['#c8c2a7','#939e8f']),'#6d8078');rect(x+2,y+2,w-4,3,'#e1d8b7');};
 const arch=(x,y,w,h,color)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#a6a18a';c.lineWidth=7;c.stroke();};
 const brass=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x+w,y+h,['#827653','#d2bb82','#98845d']),'#74694e');rect(x+5,y+5,w-10,h-10,'#e3d4ac','#91805e');};
 const paper=(x,y,w,h)=>{rect(x,y,w,h,'#e5d7b8','#9e9075');rect(x+5,y+5,w-10,h-10,'#eee0c0','#c1ad88');};
 let seed=3209+i*87;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const landscape=()=>{rect(0,0,W,H,grad(0,0,0,420,s.finished?['#9fbec8','#f8ddaa','#f1e2ba']:['#91a9b5','#d9cbb0','#efd9af']));oval(680,128,47,47,'#fff0bb');glow(680,128,115);line([[0,260],[160,145],[309,230],[475,132],[630,226],[810,149],[960,226],[960,415],[0,415]],null,0,'#8da398');line([[0,318],[150,222],[350,301],[545,208],[730,294],[960,218],[960,500],[0,500]],null,0,'#8eae99');line([[0,352],[178,303],[350,338],[620,292],[795,327],[960,302],[960,600],[0,600]],null,0,'#b0b79c');};
 const floor=(y=356)=>{rect(0,y,W,600-y,grad(0,y,0,600,['#a9ae9b','#939e8e']));for(let n=0;n<9;n++){let yy=y+n*35;for(let xx=-40+(n%2)*30;xx<W;xx+=90){rect(xx,yy,85,31,['#c0b9a2','#abb3a2','#b8bba8','#b0af98'][Math.floor(rand()*4)],'#8c998e88');}}};
 const tower=(x,y,w,h,lit)=>{stone(x,y,w,h);line([[x-12,y],[x+w/2,y-62],[x+w+12,y]],'#748a84',3,'#657b7e');arch(x+w*.29,y+23,w*.42,h*.38,lit?'#f3d48d':'#526c6d');if(lit)glow(x+w/2,y+58,w);};
 const indicator=(x,y,lab,on)=>{brass(x,y,142,55);oval(x+17,y+25,7,7,on?'#d2e4a0':'#78847c','#6f7155');text(lab,x+80,y+17,13);text(on?'ACTIVE':'INACTIVE',x+80,y+37,13);};
 landscape();
 if(i===16){
  // Canal and tower branches converge on the same stone plaza.
  line([[0,335],[173,277],[278,365],[44,600],[0,600]],null,0,'#7eaeb1');line([[0,361],[173,305],[232,373]],'#e1d3a6',11);
  tower(798,96,67,185,s.signal);line([[900,276],[748,345],[520,600]],'#d5c9a8',52);
  floor(362);line([[0,380],[260,360]],'#c1b192',20);line([[960,379],[704,361]],'#c1b192',20);
  arch(350,40,260,242,s.caught?'#ebd9a5':'#617d76');if(!s.caught){for(let x=370;x<600;x+=24)line([[x,151],[x,281]],'#a7b1a0',5);line([[362,224],[598,224]],'#9d9b79',6);}else{glow(480,151,115);brass(564,110,31,44);}
  line([[105,310],[293,310],[333,305],[378,305]],'#99845a',7);line([[380,305],[380,274]],'#9e8656',7);
  indicator(332,282,'WATERWHEEL',s.power);indicator(486,282,'TOWER SIGNAL',s.signal);
  brass(62,174,170,58);text('CANAL PATH',147,202,18);brass(731,175,170,58);text('TOWER PATH',816,203,18);
  stone(123,367,158,135);paper(116,370,168,78);line([[200,374],[200,447]],'#ab9474',2);text('TRAVELING',200,392,16);text('PAGE · 2 SLOTS',200,421,16);
  stone(330,443,78,78);line([[369,387],[338,440],[369,476],[401,440]],'#7d918a',2,role('hubcrystal','LUMINOUS')?'#f0dda0':'#81979a');if(role('hubcrystal','LUMINOUS'))glow(369,440,76);
  brass(482,415,198,100);text('GUIDE',581,435,18);text(role('hubplaque','LEGIBLE')?'Lend meaning.':'···· ·······',581,474,17);
 }else if(i===17){
  stone(465,80,418,275);arch(624,112,143,215,'#5f766f');floor(369);
  line([[0,285],[243,245],[453,188],[550,239],[270,364],[0,399]],'#7b9d9d',4,'#86b2ba');
  line([[203,158],[548,183],[533,235],[208,215]],'#725f46',7,'#ab9270');
  if(role('millfeed','WATERTIGHT'))line([[217,189],[530,210]],'#8dbfc3',15);else{line([[210,188],[420,203]],'#89b6bf',13);for(let x=292;x<535;x+=50)line([[x,215],[x+10,275]],'#98c7ca',4);}
  const wx=708,wy=247;oval(wx,wy,113,113,'#667e75','#856c4f');oval(wx,wy,89,89,'#8f9a82','#c5b48b');
  for(let j=0;j<12;j++){let q=j*Math.PI/6+(s.power ? .15 : 0);line([[wx,wy],[wx+103*Math.cos(q),wy+103*Math.sin(q)]],'#80694d',7);oval(wx+111*Math.cos(q),wy+111*Math.sin(q),12,10,'#a58c67');}oval(wx,wy,19,19,'#aa8b58','#72634c');
  if(s.power){for(let j=0;j<3;j++)line([[wx+110,wy-70+j*60],[wx+139,wy-56+j*60]],'#efdfb2',4);}
  line([[wx,wy],[wx,100],[900,100]],'#ae9667',6);
  oval(702,466,164,66,'#8ea194','#798d7f');oval(702,462,136,47,role('millbasin','POROUS')?'#9eab8c':'#7cabb4');text(role('millbasin','POROUS')?'DRAINING':'OUTFLOW BLOCKED',702,511,15,'#40554e');
  oval(176,459,72,34,role('millstone','POROUS')?'#84998b':'#aaa998','#6a7d70');if(role('millstone','POROUS'))for(let j=0;j<12;j++)oval(132+rand()*85,444+rand()*24,3,2,'#637e75');
  line([[144,40],[144,125]],'#756d53',4);line([[111,126],[177,126],[163,195],[125,195]],'#7f7453',3,'#b9a071');if(role('millchime','RINGING')){oval(144,179,57,44,'#a5b9ab55','#e4dab9');oval(144,179,75,58,'#a5b9ab22','#dbc9a0');}
  stone(360,400,103,103);line([[409,462],[s.wheelFlow?437:385,412]],'#6c674c',8);oval(s.wheelFlow?437:385,412,13,13,'#b7a06d');text(s.wheelFlow?'WHEEL':'BYPASS',412,490,15);text(s.power?'WHEEL TURNING':'WHEEL STOPPED',710,373,17,'#40554e');
 }else if(i===18){
  stone(0,0,960,360);arch(600,42,238,318,s.shutterOpen?'#b5c7b2':'#68796f');if(!s.shutterOpen){for(let y=125;y<330;y+=35)line([[609,y],[827,y]],'#a4ad91',5);}floor();
  if(s.beaconOut)line([[450,200],[610,108],[827,135],[910,40],[960,40],[960,190],[830,245]],null,0,'#ffe6a15b');
  stone(355,300,160,73);oval(435,214,78,93,role('towerbeacon','LUMINOUS')?'#f3d58c':'#586e6b','#9b987c');rect(399,154,72,116,role('towerbeacon','LUMINOUS')?'#ffe7ae':'#78918d','#b5a478');if(role('towerbeacon','LUMINOUS'))glow(435,220,124);
  line([[173,40],[173,124]],'#776749',5);line([[117,130],[229,130],[204,241],[142,241]],'#7e6b4c',4,role('towerbell','MUFFLED')?'#9a9a87':'#b6a070');oval(173,245,17,13,'#b2a17b');if(s.clearCall){oval(173,199,77,72,'#e3d2a02c','#e7d7a8');oval(173,199,111,93,'#e3d2a020','#e7d7a8');}
  paper(59,394,200,124);oval(153,447,52,59,'#adbaad','#6f847b');oval(153,404,27,11,'#879990');if(role('towervessel','WATERTIGHT'))oval(153,458,44,34,'#8bb6be');else line([[173,485],[183,517]],'#98c6c9',5);
  stone(566,402,145,99);line([[613,408],[613,441]],'#7d6d4f',3);oval(613,455,44,25,role('towerpractice','MUFFLED')?'#989b87':'#bea97f','#766950');brass(747,376,171,140);text('SIGNAL',833,397,18);text(s.beaconOut?'LIGHT ACTIVE':'LIGHT INACTIVE',833,430,13);text(s.clearCall?'CALL CLEAR':'CALL INACTIVE',833,458,13);text(s.signal?'RELAY ACTIVE':'RELAY INACTIVE',833,488,13);
 }else{
  // A single lantern serves first the reader, then the whole valley.
  arch(693,78,236,381,'#d8d4b1');if(s.finished){glow(810,174,210);line([[693,456],[806,293],[929,456]],null,0,'#efe1bf');}
  stone(0,0,126,450);stone(624,0,51,453);floor(448);
  if(s.deskLight)line([[446,214],[83,405],[350,499],[479,216]],null,0,'#ffe2a472');
  if(s.roadLight)line([[447,214],[697,98],[933,202],[933,415],[725,414]],null,0,'#ffe6a87d');
  stone(402,263,83,176);rect(399,119,94,137,role('lastlantern','LUMINOUS')?'#f3d994':'#657b79','#8f815d');line([[389,119],[447,83],[506,119]],'#746b50',5,'#a48b60');if(role('lastlantern','LUMINOUS'))glow(446,189,140);
  pathDesk();
  function pathDesk(){line([[62,388],[340,388],[365,505],[36,505]],'#89785e',4,'#b09a75');paper(74,397,244,88);line([[196,401],[196,479]],'#ac987a',2);text(role('lastmanuscript','LEGIBLE')?'FINAL':'·····',135,421,16);text(role('lastmanuscript','LEGIBLE')?'MANUSCRIPT':'··········',255,421,16);if(s.read)text('READ',195,459,18,'#4b695b');}
  brass(407,404,109,88);line([[461,460],[s.direction==='desk'?432:489,416]],'#625c48',7);oval(s.direction==='desk'?432:489,416,10,10,'#a99468');text(s.direction==='desk'?'DESK':'ROAD',461,479,15);
  if(!s.outwardOpen){for(let y=135;y<335;y+=36)line([[686,y],[790,y]],'#858f7e',5);rect(685,129,107,210,'#6f828080','#a8a68b');}else{stone(667,117,30,222);}
  text(s.finished?'THE WORLD IS OPEN':s.roadLight?'ROAD ILLUMINATED':'THE ONWARD ROAD',809,520,18,'#486458');
 }
}
