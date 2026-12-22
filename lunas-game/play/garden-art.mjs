import {has,dryPath,beam,orchardReady} from './engine.mjs';
export function paintGarden(canvas,i,s){
 const c=canvas.getContext('2d'),W=960,H=600;
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.strokeRect(x,y,w,h);}};
 const path=(pts,stroke,width=3,fill=null)=>{c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();}};
 const oval=(x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);stops.forEach((v,j)=>g.addColorStop(j/(stops.length-1),v));return g;};
 const glow=(x,y,r)=>{let g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#fff4b6aa');g.addColorStop(1,'#fff4b600');oval(x,y,r,r,g);};
 let seed=217+i*31;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const stone=(x,y,w,h)=>{rect(x,y,w,h,grad(x,y,x,y+h,['#b8b8a0','#788b7d']),'#58685d');rect(x+2,y+2,w-4,3,'#e4d3ae');};
 const leaf=(x,y,r,shade='#739a66')=>{oval(x,y,r,r*.56,shade,'#3e634e');};
 const flower=(x,y,r,col)=>{for(let j=0;j<5;j++){let a=j*Math.PI*2/5;oval(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.8,r*.7,col);}oval(x,y,r*.55,r*.55,'#eed6a1');};
 const tree=(x,y,scale=1)=>{path([[x-10*scale,y],[x-5*scale,y-150*scale],[x-55*scale,y-215*scale],[x-13*scale,y-180*scale],[x+50*scale,y-230*scale],[x+13*scale,y-150*scale],[x+14*scale,y]],'#615f49',3,'#81765a');for(let j=0;j<40;j++){let a=rand()*Math.PI*2,r=rand()*95*scale;leaf(x+Math.cos(a)*r,y-205*scale+Math.sin(a)*r,18+rand()*21,['#68845e','#77946d','#4c735b'][j%3]);}};
 const arch=(x,y,w,h,open)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=open?'#e4d4a3':'#41594e';c.fill();c.strokeStyle='#9f9b7d';c.lineWidth=12;c.stroke();};
 const floor=()=>{path([[0,355],[960,355],[960,600],[0,600]],null,0,grad(0,355,0,600,['#a6aa91','#737b68']));for(let x=-500;x<1500;x+=125)path([[480+(x-480)*.28,355],[x,600]],'#6b7d6d77',2);for(let y=365;y<600;y+=32)path([[0,y],[960,y]],'#596e6377',2);};
 const pot=(x,y,bloom)=>{path([[x-28,y],[x+28,y],[x+20,y+38],[x-20,y+38]],'#66554c',2,'#ae8b6a');oval(x,y,30,8,'#524f3b');path([[x,y],[x,y-60]],'#426c49',5);leaf(x-16,y-22,20);leaf(x+17,y-35,18);if(bloom)flower(x,y-61,13,'#d6b1b5');else oval(x,y-59,9,13,'#a2839a');};
 const crystal=(x,y,lit)=>{if(lit)glow(x,y,80);path([[x,y-53],[x-29,y],[x-10,y+37],[x+17,y+37],[x+31,y]],'#bbd4ce',2,lit?'#9ad7d6':'#587976');path([[x,y-53],[x,y+37]],'#c7e2d6',2);};
 const lantern=(x,y,lit)=>{if(lit)glow(x,y,130);path([[x,y-90],[x,y-40]],'#504c3e',5);path([[x-34,y-38],[x+34,y-38],[x+25,y+48],[x-25,y+48]],'#6d5e42',6,lit?'#ffdf8f':'#657a72');path([[x-36,y-38],[x,y-64],[x+36,y-38]],'#534d3d',4,'#9d8862');path([[x,y-38],[x,y+48]],'#82734e',4);};
 rect(0,0,W,H,grad(0,0,0,H,i===7?['#39475e','#7f8c8b','#a89e86']:['#6a9290','#a5b9a4','#c1bea1']));
 if(i===4){
  // Glasshouse roof, rain-streaked panes, steel ribs and stone benches.
  for(let x=0;x<W;x+=120){rect(x,95,118,255,'#b6d5cb66','#587f77');path([[x,95],[480,-80]],'#829c8f',5);for(let j=0;j<6;j++){let a=x+rand()*116,b=100+rand()*240;path([[a,b],[a-9,b+36]],'#d9eeea99',2);}}
  path([[0,95],[480,-55],[960,95]],'#658276',9);path([[0,353],[960,353]],'#739389',9);floor();
  for(let x of [70,290,490]){stone(x,358,170,38);stone(x+18,396,22,93);stone(x+132,396,22,93);}
  let warm=has(s,'sunstone','WARM');if(warm)glow(182,389,75);oval(182,407,74,39,warm?'#d6ae73':'#8a9892','#827e67');
  oval(337,501,76,31,has(s,'moss','MOIST')?'#618b62':'#a8a275','#627654');for(let j=0;j<30;j++)leaf(278+rand()*115,485+rand()*32,10,has(s,'moss','MOIST')?'#769d6a':'#aaa47c');
  arch(650,70,192,200,s.grown);stone(642,274,208,25);
  for(let x=654;x<=835;x+=41)path([[x,460],[x,161]],'#7b7257',5);for(let y=185;y<=460;y+=42)path([[650,y],[840,y]],'#847c5e',5);
  stone(462,444,205,91);rect(474,454,181,53,has(s,'bed','MOIST')?'#676b4a':'#948066');if(has(s,'bed','WARM'))glow(565,467,86);
  if(s.grown){let pts=[[565,466],[600,420],[660,375],[692,327],[672,282],[723,234],[759,175]];path(pts,'#49734c',12);for(let j=0;j<pts.length;j++){let[x,y]=pts[j];leaf(x-18,y,26);leaf(x+25,y-12,24);}flower(759,175,16,'#d8c795');}
  else{path([[565,465],[558,420]],'#426d4c',5);leaf(545,429,18);leaf(573,420,18);}
 }else if(i===5){
  floor();for(let x of [35,883])tree(x,400,.9);for(let j=0;j<80;j++){let x=rand()*W,y=rand()*350;path([[x,y],[x-6,y+25]],'#d1e4df88',2);}
  stone(80,162,120,160);path([[144,235],[144+(s.sluice==='basin'?35:-43),174]],'#554d39',12);oval(144+(s.sluice==='basin'?35:-43),174,12,12,'#ad946b');
  // Trough joins the catchment and basin; state changes water continuity.
  path([[200,270],[315,243],[506,257],[600,207]],'#7c8371',35);path([[200,270],[315,243],[506,257],[600,207]],'#aeb3a0',25);path([[200,270],[315,243],[506,257],[600,207]],'#78aeb0',12);
  if(!has(s,'trough','WATERTIGHT'))for(let x of [340,430]){path([[x,255],[x-14,294],[x,341]],'#74acb5',5);oval(x,349,30,7,'#78adb899');}
  oval(655,212,135,78,'#999f84','#5d7863');oval(655,211,116,60,has(s,'basin','POROUS')?'#6b7958':'#83a9aa');for(let j=0;j<35;j++)leaf(568+rand()*168,173+rand()*77,11,'#7d9665');
  const dry=dryPath(s);path([[451,330],[734,306],[960,410],[960,600],[394,600]],null,0,dry?'#b5b5a0':'#6f9eaa');for(let j=0;j<6;j++)oval(548+j*57,480-j*29,50,20,dry?'#c4c2a9':'#9cb9b6','#697e73');if(!dry)for(let j=0;j<35;j++){let x=460+rand()*500,y=370+rand()*220;path([[x,y],[x+30,y]],'#b1d9d280',2);}
  path([[960,284],[810,305],[758,345]],'#c3bda2',22);path([[960,284],[810,305],[758,345]],'#7f8a78',2);
  // Watering vessel, rim, handle and spout; not a living plant.
  oval(144,463,58,9,'#596b5d66');oval(108,417,18,27,'#8f9171','#5a6659');oval(108,417,10,17,'#9caa95');path([[117,388],[166,388],[179,410],[170,456],[119,456],[111,413]],'#647268',3,grad(110,390,180,454,['#9ba994','#c1b89a','#7d8876']));path([[169,413],[206,387],[211,394],[181,435]],'#677666',3,'#a4ad98');oval(143,388,27,9,'#748b80','#596f65');oval(143,388,21,5,has(s,'vessel','WATERTIGHT')?'#8ec3c7':'#536e6b');if(!has(s,'vessel','WATERTIGHT'))path([[169,429],[185,451],[176,479]],'#7aafb2',4);
  oval(269,510,65,31,has(s,'stone','POROUS')?'#8c9781':'#a8aba0');if(has(s,'stone','POROUS'))for(let j=0;j<22;j++)oval(219+rand()*100,500+rand()*24,3,3,'#5e766a');
 }else if(i===6){
  floor();for(let x of [40,475,895]){stone(x,55,25,300);arch(x-6,25,105,205,false);}arch(746,25,190,280,beam(s));
  lantern(134,223,has(s,'lamp','LUMINOUS'));rect(313,120,65,225,has(s,'shutter','TRANSPARENT')?'#b9e3da66':'#829a97','#9c967c');for(let y=130;y<340;y+=35)path([[315,y],[376,y]],'#819f98',2);
  stone(572,330,60,35);path([[596,330],[596,210]],'#6f6950',7);
  let mx=596,my=228;path(s.aligned?[[mx-49,my+64],[mx+49,my-64]]:[[mx-49,my-64],[mx+49,my+64]],has(s,'mirror','REFLECTIVE')?'#d2e9df':'#707971',18);oval(mx,my,10,10,'#a18b59');
  oval(838,122,23,36,beam(s)?'#fff1ac':'#9a8156','#c0a571');if(beam(s))glow(838,122,75);
  if(has(s,'lamp','LUMINOUS')){const clear=has(s,'shutter','TRANSPARENT');path([[145,223],[clear?596:313,223]],'#f7e8a8',8);if(clear&&has(s,'mirror','REFLECTIVE'))path([[596,223],s.aligned?[838,122]:[825,370]],'#f7e8a8',8);}
  crystal(125,458,has(s,'crystal','LUMINOUS'));rect(242,460,75,60,has(s,'sample','TRANSPARENT')?'#c3e6de66':'#849892','#748e87');rect(395,461,74,45,has(s,'plate','REFLECTIVE')?'#d2e0ca':'#8a917b','#656f64');
 }else{
  floor();tree(200,375,1.2);tree(744,395,1.24);tree(920,400,.85);oval(480,565,320,45,'#8e9d79');
  lantern(605,159,has(s,'lantern','LUMINOUS'));crystal(134,408,has(s,'crystal','LUMINOUS'));pot(451,486,has(s,'pot','BLOOMING'));
  for(let j=0;j<9;j++){let x=281+j*5,y=491;path([[x,y],[x-20+rand()*40,y-60]],'#5e8156',4);leaf(x-14,y-38,13,has(s,'herbs','FRAGRANT')?'#8caa6b':'#758269');}
  if(has(s,'herbs','FRAGRANT'))for(let j=0;j<3;j++)path([[285+j*12,430],[294+j*12,418],[285+j*12,407]],'#d7c9a5aa',2);
  for(let j=0;j<9;j++){let x=684+rand()*105,y=280+rand()*88;if(has(s,'blossom','BLOOMING'))flower(x,y,14,'#e6c5ca');else oval(x,y,7,11,'#b38e9c');}
  if(has(s,'blossom','FRAGRANT'))for(let j=0;j<4;j++)path([[765+j*12,285],[777+j*12,269],[765+j*12,253]],'#f0d8b5aa',2);
  let mx=s.pollinated?724:211,my=s.pollinated?318:212;for(let j=0;j<6;j++){let x=mx+rand()*95-40,y=my+rand()*60-30;oval(x-8,y,11,7,'#f1d7a9');oval(x+8,y,11,7,'#e3c99c');oval(x,y,3,9,'#716b54');}
  if(s.pollinated){glow(835,488,48);oval(835,486,18,11,'#bda06b','#f0d5a0');path([[831,494],[841,478]],'#7e694f',2);}
 }
 // A consistent quiet paper-and-twilight finish.
 let v=c.createRadialGradient(480,290,250,480,290,600);v.addColorStop(0,'#182b3000');v.addColorStop(1,'#182b3055');rect(0,0,W,H,v);
}
