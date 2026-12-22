import {has,gateOpen} from './engine.mjs';
export function paint(canvas,s){
 const c=canvas.getContext('2d'); const W=960,H=600;
 const poly=(p,fill,stroke,width=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}};
 const line=(p,stroke,width=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.stroke();};
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.strokeRect(x,y,w,h);}};
 const oval=(x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}};
 const gradient=(x,y,x2,y2,colors)=>{let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;};
 let seed=172;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const arch=(x,y,w,h,fill,stroke,width=1)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}};
 const shadow=(x,y,rx)=>oval(x,y,rx,10,'#263f3690');
 const stone=(x,y,w,h)=>{rect(x,y,w,h,gradient(x,y,x,y+h,['#b9b9a3','#8c9b85']),'#6c8174');rect(x+2,y+2,w-4,3,'#d3cdb1');};
 // Distant hills, open blue-green sky and warm walled garden.
 rect(0,0,W,H,gradient(0,0,0,330,['#8bb9b4','#d7dcb9','#e8d4a0']));
 oval(700,68,38,38,'#fff1b8');
 poly([[0,125],[120,56],[230,118],[360,54],[480,125],[620,75],[790,108],[960,50],[960,240],[0,240]],'#7b9d89');
 poly([[0,170],[130,93],[250,155],[430,94],[630,150],[810,83],[960,150],[960,250],[0,250]],'#668a76');
 // Back wall and crenellations.
 rect(92,78,776,216,gradient(0,78,0,294,['#c5c4a5','#8f9c84']));
 for(let j=0;j<6;j++)for(let x=90-(j%2)*36;x<870;x+=74){let y=82+j*35;rect(x,y,72,33,['#adb39a','#bec0a2','#a2af98','#b7b9a0'][Math.floor(rand()*4)],'#839480');}
 for(let x=90;x<866;x+=84){stone(x,51,49,42);rect(x-4,50,57,7,'#d0c8a9');}
 // Side walls converge toward the center.
 poly([[0,72],[180,130],[180,290],[0,443]],gradient(0,0,180,0,['#657e72','#acb198']),'#62776b',2);
 poly([[960,75],[780,130],[780,290],[960,443]],gradient(780,0,960,0,['#a6b299','#617b70']),'#62776b',2);
 for(let y=105;y<400;y+=39){line([[0,y],[180,135+(y-105)*.54]],'#778b7a',2);line([[960,y],[780,135+(y-105)*.54]],'#778b7a',2);}
 // Courtyard paving, courtyard road and overgrown grass.
 poly([[0,443],[180,290],[780,290],[960,443],[960,600],[0,600]],gradient(0,285,0,600,['#98a68b','#d7cbb0','#c9b78e']));
 poly([[425,278],[535,278],[710,600],[260,600]],gradient(0,278,0,600,['#d6d2b2','#e8d5ab']));
 for(let j=0;j<9;j++){let y=300+j*j*4.5; if(y>600)break;line([[0,y],[960,y]],'#8e987d80',1.5);}
 for(let i=0;i<13;i++){let x=i*120-240;line([[480+(x-480)*.17,286],[x,600]],'#8f9a8080',1.5);}
 for(let i=0;i<320;i++){let x=rand()*960,y=290+rand()*310;if(Math.abs(x-480)<(y-280)*.7)continue;oval(x,y,2+rand()*5,1+rand()*2,['#667d63','#84976a','#b7b8a0','#b9a47f'][Math.floor(rand()*4)]);}
 // Tall arch and gateway.
 arch(361,74,238,225,'#b3b8a0','#778d7f',5);
 arch(384,101,192,197,'#536f5f','#d5cbb0',4);
 arch(396,112,168,186,gradient(0,112,0,300,['#99b5a0','#d9dab1','#bfc4a1']));
 poly([[410,298],[550,298],[500,230],[460,230]],'#c9c5a1');
 for(let x=365;x<601;x+=27){let a=Math.PI+(x-365)/236*Math.PI;let xx=480+114*Math.cos(a),yy=190+114*Math.sin(a);line([[xx,yy],[480+98*Math.cos(a),190+98*Math.sin(a)]],'#7a8d7d',3);}
 if(!gateOpen(s)){
   for(let x=407;x<=553;x+=18)line([[x,Math.max(121,194-Math.sqrt(Math.max(0,82*82-(x-480)**2)))],[x,298]],'#324d49',6);
   rect(397,206,166,9,'#40574d');rect(397,266,166,8,'#40574d');
   if(has(s,'gate','LOCKED')){rect(468,208,24,23,'#b88b46','#604a2f');c.strokeStyle='#d9b36e';c.lineWidth=5;c.beginPath();c.arc(480,208,8,Math.PI,0);c.stroke();oval(480,219,2.6,4,'#58472c');}
 }else{
   // Raised portcullis: the passage itself is clear; iron teeth remain above.
   for(let x=407;x<=553;x+=18){let y=Math.max(118,188-Math.sqrt(Math.max(0,78*78-(x-480)**2)));line([[x,y],[x,153]],'#324d49',5);}
   rect(397,151,166,8,'#40574d');
   line([[400,160],[400,296]],'#718778',3);line([[560,160],[560,296]],'#718778',3);
 }
 if(has(s,'gate','FRAGILE'))line([[385,175],[394,191],[381,207],[393,219]],'#e9f0cb',3);
 // Counterweight and pulley: separate from lock, connected to gate.
 const low=has(s,'counterweight','HEAVY');const cy=low?211:129;
 line([[557,100],[632,100],[632,cy]],'#5e5945',4);
 oval(632,100,12,12,'#b7a77b','#605947');
 rect(607,cy,50,43,gradient(607,cy,657,cy+43,['#b9ad8d','#6b776c']),'#4e6256');
 rect(614,cy+7,36,5,'#dbcfab');if(low){line([[608,cy+43],[655,cy+43]],'#454b39',5);}
 // Ivy and flowers around the walls.
 for(let i=0;i<8;i++){let x=i<4?30+i*47:930-(i-4)*47; let y=100+rand()*72;line([[x,y],[x+9,260],[x-8,320]],'#506d4f',4);for(let j=0;j<18;j++){const yy=y+j*10,xx=x+Math.sin(j*1.3)*15;oval(xx,yy,8+rand()*5,5+rand()*4,['#527b50','#6e935c','#416d50','#8d9d69'][Math.floor(rand()*4)]);}}
 for(let i=0;i<48;i++){let x=(i<24?35:800)+rand()*125,y=325+rand()*185;line([[x,y],[x-3,y-9]],'#587d50',1.5);if(i%3===0)oval(x-3,y-9,3,3,['#e3d07a','#e1ac92','#e8e1bd'][i%3]);}
 function flame(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);let glow=c.createRadialGradient(0,-15,2,0,-15,68);glow.addColorStop(0,'#ffe5a490');glow.addColorStop(1,'#ffcf7300');oval(0,-15,70,65,glow);poly([[-24,0],[-30,-22],[-10,-45],[-4,-26],[9,-73],[22,-40],[30,-24],[21,0]],'#d97334');poly([[-15,0],[-20,-21],[-3,-39],[4,-19],[13,-45],[21,-18],[13,0]],'#f9c45e');poly([[-7,0],[-9,-13],[3,-25],[10,-10],[6,0]],'#fff1a6');c.restore();}
 function effects(id,x,y,scale=1){if(has(s,id,'HEAVY')){line([[x-27*scale,y+6],[x-16*scale,y+1],[x-7*scale,y+8]],'#485647',2);line([[x+19*scale,y+7],[x+27*scale,y+1],[x+35*scale,y+8]],'#485647',2);}if(has(s,id,'BURNING')&&id!=='brazier')flame(x,y-28*scale,.65*scale);if(has(s,id,'FRAGILE'))line([[x-12*scale,y-50*scale],[x+1*scale,y-39*scale],[x-7*scale,y-27*scale],[x+12*scale,y-13*scale]],'#fff7d5',2);if(has(s,id,'FLOATING')){for(let j=0;j<3;j++)oval(x-15+j*15,y+18+j%2*4,4,2,'#e9f7bc');}}
 function object(id,x,y,draw){let floating=has(s,id,'FLOATING');shadow(x,y,38);const yy=y-(floating?(id==='statue'?88:42):0);c.save();c.translate(x,yy);draw();c.restore();effects(id,x,yy);}
 // Statue, an identifiable carved knight with plinth.
 object('statue',s.moved?624:480,s.moved?427:415,()=>{
  rect(-42,-14,84,14,'#73877b','#4e6a60');rect(-34,-25,68,11,'#b9beaa','#71877b');
  const col=gradient(-36,0,34,0,['#85998e','#c8cbb8','#798e80']);
  poly([[-25,-25],[-26,-66],[-43,-85],[-27,-111],[-14,-115],[14,-115],[29,-109],[39,-83],[24,-65],[24,-25]],col,'#627c70',2);
  poly([[-17,-27],[-8,-63],[8,-63],[17,-27]],'#a1ab96','#728675',2);
  oval(0,-135,22,26,col,'#667e72');poly([[-21,-138],[0,-151],[21,-138],[17,-127],[-17,-127]],'#b8c0ac','#6c8276');
  line([[-13,-134],[13,-134]],'#536b62',3);line([[-17,-103],[-3,-88],[13,-100]],'#6b8578',3);
  poly([[22,-96],[40,-83],[30,-43],[16,-58]],'#919f8d','#677e71');line([[-29,-96],[-49,-29]],'#62776c',7);line([[-43,-48],[-22,-42]],'#bdc2af',5);
 });
 // Guard and bench.
 rect(716,278,116,14,'#80684c','#4a5745');rect(726,292,9,33,'#5e654b');rect(814,292,9,33,'#5e654b');
 object('guard',770,310,()=>{const asleep=has(s,'guard','SLEEPING');let x=asleep?12:0,y=asleep?-53:-91;
  if(asleep){poly([[-38,-25],[-27,-62],[14,-69],[39,-38],[25,-20],[-16,-16]],'#527e72','#304b47',2);line([[-19,-22],[-35,2],[-48,2]],'#3b574f',14);line([[10,-20],[23,2],[35,2]],'#3b574f',14);}
  else{poly([[-26,-67],[-17,-39],[-20,-5],[-6,-5],[0,-38],[7,-5],[22,-5],[21,-40],[27,-67]],'#527e72','#304b47',2);line([[-25,-66],[-40,-38]],'#3b574f',10);line([[25,-66],[39,-38]],'#3b574f',10);}
  oval(x,y-14,18,20,'#c39369','#554b39');poly([[x-20,y-15],[x-17,y-34],[x+17,y-34],[x+21,y-15]],'#b2b9a7','#52685c',2);line([[x-12,y-13],[x-7,y-13]],'#493e30',2);line([[x+6,y-13],[x+11,y-13]],'#493e30',2);
  if(asleep){c.font='bold 18px Georgia';c.fillStyle='#f9f4d4';c.fillText('z z',x+20,y-36);}
 });
 // Brazier.
 object('brazier',163,356,()=>{line([[-29,-37],[-20,-2]],'#5d5137',6);line([[29,-37],[20,-2]],'#5d5137',6);line([[0,-34],[0,1]],'#5d5137',6);poly([[-42,-47],[42,-47],[30,-25],[-30,-25]],gradient(-42,0,42,0,['#80613a','#c6a35d','#725637']),'#695438',2);oval(0,-47,43,12,'#5b5642','#b69a62');if(has(s,'brazier','BURNING'))flame(0,-48,.95);else for(let j=0;j<4;j++)oval(-24+j*15,-47,7,4,'#353e36');});
 // Vase.
 object('vase',221,526,()=>{let col=gradient(-45,0,45,0,['#9e654e','#deac7c','#a45d45']);c.beginPath();c.moveTo(-22,-95);c.bezierCurveTo(-9,-72,-39,-72,-40,-34);c.bezierCurveTo(-43,-5,-25,0,0,0);c.bezierCurveTo(25,0,43,-5,40,-34);c.bezierCurveTo(39,-72,9,-72,22,-95);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#805141';c.lineWidth=2;c.stroke();oval(0,-95,23,8,'#724d3e','#dba477');line([[-37,-47],[37,-47]],'#f2c591',4);line([[-39,-36],[39,-36]],'#795c4c',3);for(let i=-24;i<30;i+=12)line([[i,-47],[i+6,-36]],'#f1c18c',2);});
 // Crystal plinth and faceted magical stone.
 stone(750,505,77,16);stone(765,463,48,43);stone(751,451,76,12);
 object('crystal',789,450,()=>{const y=-44;poly([[0,y-58],[-28,y-22],[-27,y+20],[0,y+43],[31,y+13],[26,y-21]],'#64b5ae','#d6f1d1',2);poly([[0,y-58],[-28,y-22],[0,y-8]],'#c2f0c7');poly([[0,y-58],[26,y-21],[0,y-8]],'#71d6c4');poly([[0,y-8],[31,y+13],[0,y+43]],'#438f94');poly([[0,y-8],[-27,y+20],[0,y+43]],'#81d5bb');line([[0,y-58],[0,y+43]],'#e4f6c9',2);if(has(s,'crystal','LOCKED')){rect(-17,y-2,34,23,'#b88b46','#654925');c.beginPath();c.arc(0,y-2,11,Math.PI,0);c.strokeStyle='#e7c487';c.lineWidth=5;c.stroke();}});
 // Subtle vignette without hiding interaction targets.
 let vignette=c.createRadialGradient(480,300,260,480,300,600);vignette.addColorStop(0,'#243a2a00');vignette.addColorStop(1,'#253b3840');rect(0,0,W,H,vignette);
}
