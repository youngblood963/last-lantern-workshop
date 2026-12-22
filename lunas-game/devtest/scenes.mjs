import {paintFinale} from './finale-art.mjs';
import {paintLibrary} from './library-art.mjs';
import {paintCity} from './city-art.mjs';
import {paintGarden} from './garden-art.mjs';
import {has,sound,doorOpen,seaworthy} from './engine.mjs';
import {paint as courtyard} from './art.mjs';
export function paintScene(canvas,i,s,boatX=null){
 if(i>=16){paintFinale(canvas,i,s);return;}
 if(i>=12){paintLibrary(canvas,i,s);return;}
 if(i>=8){paintCity(canvas,i,s);return;}
 if(i>=4){paintGarden(canvas,i,s);return;}
 if(i===0){courtyard(canvas,s);return;}
 const c=canvas.getContext('2d'),W=960,H=600;
 const box=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}};
 const poly=(p,fill,stroke,sw=2)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke();}};
 const line=(p,stroke,sw=2)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=sw;c.lineCap='round';c.stroke();};
 const oval=(x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
 const grad=(x,y,x2,y2,colors)=>{let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g;};
 const glow=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,r,r,g);};
 const arch=(x,y,w,h,fill,stroke,sw=3)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke();}};
 let seed=215+i*19;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const dust=(color,n=240)=>{for(let j=0;j<n;j++){let x=rand()*W,y=rand()*H;oval(x,y,1+rand()*1.8,1+rand(),color);}};
 const waves=(x,y)=>{for(let r=44;r<105;r+=20){c.beginPath();c.ellipse(x,y,r,r*.7,0,-Math.PI*.9,-Math.PI*.1);c.strokeStyle='#d5f4ed80';c.lineWidth=3;c.stroke();c.beginPath();c.ellipse(x,y,r,r*.7,0,Math.PI*.1,Math.PI*.9);c.stroke();}};
 const stone=(x,y,w,h)=>{box(x,y,w,h,grad(x,y,x,y+h,['#bdb9ab','#727b79']),'#596868');box(x+2,y+2,w-4,3,'#d0c5ad');};
 if(i===1){
  box(0,0,W,H,grad(0,0,0,H,['#354b53','#747f7d','#a9a898','#6c7570']));
  // A deep, quiet vaulted gallery, repeated stone ribs and floor paving.
  for(let j=0;j<5;j++){let inset=j*48;arch(42+inset,-115+inset*1.05,876-2*inset,485-inset*.7,grad(0,0,0,460,['#62777a','#a8aca0','#7c8984']),'#435b62',14);arch(68+inset,-88+inset,824-2*inset,460-inset*.68,null||'#81908b','#b9b9a4',3);}
  arch(311,83,338,320,'#5e7374','#d0c7ad',7);arch(343,113,274,290,grad(0,113,0,403,['#6a8a92','#b0c3b1','#9ba39a']),'#53656a',4);
  for(let j=0;j<5;j++){let y=168+j*46;line([[348,y],[612,y]],'#7b9090',4);}
  for(let x of [50,284,666,910]){stone(x-17,108,34,340);stone(x-24,438,48,16);stone(x-27,96,54,18);}
  poly([[0,470],[310,390],[650,390],[960,470],[960,600],[0,600]],grad(0,390,0,600,['#9aa69a','#b6b5a3','#858e82']));
  for(let x=-400;x<1500;x+=135)line([[480+(x-480)*.25,390],[x,600]],'#667d7480',2);
  for(let y=412;y<600;y+=26)line([[0,y],[960,y]],'#6e807880',2);
  // Door, ornate bronze listening reliefs.
  arch(667,104,220,300,'#87938c','#b9b29e',8);
  arch(688,128,178,276,doorOpen(s)?grad(0,120,0,404,['#cad7bd','#e8d8a8']):'#354f53','#425d5c',5);
  if(!doorOpen(s)){for(let x=708;x<861;x+=20)line([[x,208],[x,400]],'#617679',3);oval(777,252,32,39,'#a28e61','#d7c599');for(let j=0;j<3;j++)c.strokeStyle='#374e4c',c.strokeRect(772+j*3,235+j*4,7,32-j*8);}
  else{poly([[689,400],[711,165],[728,192],[729,400]],'#466466','#8f9b8b');poly([[866,400],[844,165],[827,192],[826,400]],'#466466','#8f9b8b');}
  // Suspended chime near left, bell central with stone pedestal.
  line([[220,65],[220,170]],'#665f4c',6);box(149,168,142,12,'#b6a57e','#625b49');
  let ringing=sound(s,'chime');for(let j=0;j<5;j++){let x=167+j*25,y=188+(j%2)*7;line([[x,180],[x,y]],'#5d5f4c');box(x-7,y,14,95+j*7,grad(x-7,y,x+7,y,['#807b60','#d4c59b','#72664a']),'#605d4a');oval(x,y+95+j*7,7,4,'#544f42');}
  if(has(s,'chime','MUFFLED')){poly([[149,168],[291,168],[304,306],[138,306]],'#5f5d77','#a7a1b3');for(let k=0;k<6;k++)line([[154+k*25,174],[144+k*30,302]],'#827d91',2);}if(ringing)waves(220,270);
  stone(397,436,187,29);stone(423,405,135,32);line([[490,112],[490,224]],'#5b665b',8);oval(490,230,19,14,'#a68e5c','#645a43');
  c.beginPath();c.moveTo(475,239);c.bezierCurveTo(422,253,444,341,407,370);c.lineTo(573,370);c.bezierCurveTo(536,341,558,253,505,239);c.closePath();c.fillStyle=grad(404,240,573,370,['#746044','#e2c784','#806d4c']);c.fill();c.strokeStyle='#645840';c.lineWidth=3;c.stroke();oval(490,374,84,15,'#847047','#c7ac70');oval(490,388,12,14,'#514b3a');
  if(has(s,'bell','MUFFLED')){poly([[453,236],[527,236],[552,281],[583,375],[560,401],[418,401],[397,375],[429,281]],'#73657e','#b9adc1');for(let j=0;j<7;j++)line([[464+j*10,245],[417+j*24,390]],'#9a8da6',2);}if(sound(s,'bell'))waves(490,319);
  stone(96,487,205,23);stone(113,510,23,35);stone(255,510,23,35);dust('#e1e0c544');
 }else if(i===2){
  box(0,0,W,H,grad(0,0,0,600,['#657d8d','#c1c7b3','#e2d5a5']));
  oval(713,72,43,43,'#f9e9b9');
  for(let j=0;j<3;j++){let pts=[[0,245]];for(let x=0;x<=960;x+=60)pts.push([x,120+j*25+Math.sin(x*.01+j)*35+rand()*25]);pts.push([960,300],[0,300]);poly(pts,['#8caaa0','#678d82','#506f65'][j]);}
  poly([[0,234],[290,265],[412,385],[512,600],[0,600]],grad(0,220,0,600,['#7d9c76','#b9bc8e','#a69b70']));
  poly([[960,221],[713,260],[612,382],[567,600],[960,600]],grad(0,220,0,600,['#799a7f','#bab99a','#968866']));
  poly([[285,252],[713,255],[612,387],[567,600],[512,600],[412,385]],grad(0,250,0,600,['#7ba9ac','#4c8c99','#367985']));
  // Water expands across lower central scene.
  for(let j=0;j<98;j++){let y=277+rand()*316;let a=(y-250)/350;let x1=292+220*a,x2=713-146*a;let x=x1+rand()*Math.max(1,x2-x1);line([[x,y],[Math.min(x+15+rand()*30,x2),y]],j%4===0?'#dbdcc080':'#b0d3cb60',1+rand());}
  // Paths, reeds, trees at both banks.
  poly([[0,338],[169,328],[273,415],[320,600],[207,600],[135,415],[0,413]],'#cfc6a2');
  poly([[960,297],[843,297],[765,347],[685,420],[715,451],[865,361],[960,372]],'#d2c8a5');
  for(let j=0;j<25;j++){let x=j<13?rand()*240:760+rand()*200,y=255+rand()*90;line([[x,y],[x,y-37-rand()*35]],'#486454',4);oval(x,y-45,18+rand()*20,26+rand()*19,['#547f69','#6e9374','#466e62'][j%3]);}
  for(let j=0;j<75;j++){let y=301+rand()*280,a=(y-250)/350,x=j%2?292+220*a-12-rand()*35:713-146*a+12+rand()*35;line([[x,y],[x-9,y-18-rand()*15]],'#536f54',2);}
  // Dock ropes and both shore posts. Rope is visible across the channel.
  for(let x of [204,758]){box(x-7,250,14,81,'#685d43','#4b503e');oval(x,250,12,5,'#b7a579');}
  c.beginPath();c.moveTo(204,270);c.quadraticCurveTo(480,316,758,270);c.strokeStyle='#d3ba82';c.lineWidth=4;c.stroke();
  // Buoy remains near shore after settling.
  let by=has(s,'buoy','FLOATING')?257:296;
  oval(411,310,37,8,'#315b6270');oval(411,by,29,33,'#ceac72','#6d6650');box(398,by-25,26,50,'#a46750');oval(411,by-31,9,6,'#d8c795');
  // Vessel, visible transparent lid and leakage.
  oval(122,520,42,9,'#526b5170');poly([[86,450],[101,432],[141,432],[159,450],[151,516],[94,516]],grad(86,450,159,516,['#a47a5c','#d1b080','#92634c']),'#775e48');oval(122,434,28,10,'#b1d7d1','#5d8e8d');oval(122,434,22,6,'#6ca6ad');
  if(!has(s,'vessel','WATERTIGHT')){line([[149,481],[159,491],[154,507],[165,520]],'#8fcbd1',4);oval(163,523,25,6,'#8fcbd180');}
  // Boat remains on its actual bank; hull and waterline vary with properties.
  let x=boatX??(s.boatSide==='near'?350:646),y=has(s,'boat','FLOATING')?445:483;
  oval(x,y+40,114,13,'#406b6570');poly([[x-113,y-12],[x-65,y-36],[x+53,y-36],[x+114,y-12],[x+84,y+29],[x-76,y+29]],grad(x-113,y,x+114,y,['#755843','#b58b5d','#725840']),'#4d5142',3);poly([[x-95,y-12],[x-57,y-25],[x+50,y-25],[x+93,y-12],[x+67,y+5],[x-62,y+5]],'#725d48','#ceb38a');for(let k=-60;k<65;k+=42)line([[x+k,y-27],[x+k,y+6]],'#d1b38b',7);
  line([[x-75,y+12],[x+85,y+12]],has(s,'boat','WATERTIGHT')?'#caf0db':'#b5c4a3',4);if(!has(s,'boat','WATERTIGHT'))line([[x+17,y+8],[x+11,y+16],[x+24,y+25]],'#597a83',3);
  if(has(s,'boat','FLOATING'))for(let k=0;k<3;k++)line([[x-85+k*12,y+42+k*8],[x+85-k*12,y+42+k*8]],'#d1e6d2a0',2);
  dust('#ebe7c83b',150);
 }else{
  box(0,0,W,H,grad(0,0,0,H,['#363c51','#605969','#8c827c']));
  // Twilight archive with shelving and deeply inset window.
  arch(340,32,282,321,'#b4aa9c','#79747d',7);arch(360,53,242,300,grad(0,50,0,350,['#415877','#8999aa','#d7cdb6']),'#c5b9a2',4);oval(494,120,27,27,'#f2e3bd');
  for(let j=0;j<4;j++)line([[382+j*57,132],[382+j*57,352]],'#716d79',5);line([[361,194],[602,194]],'#7c7a84',6);
  function shelf(x,w){box(x,69,w,359,'#534851','#9c8c80');for(let y=92;y<421;y+=92){box(x+9,y,w-18,71,'#383a45');for(let b=x+12;b<x+w-18;){let bw=10+rand()*19,bh=40+rand()*27;box(b,y+70-bh,bw,bh,['#7d635e','#657d79','#9c896e','#73617a','#9ba499'][Math.floor(rand()*5)],'#4e4c52');line([[b+3,y+77-bh],[b+bw-3,y+77-bh]],'#d5c7a2',1);b+=bw+3;}box(x+4,y+71,w-8,10,'#a38d73');}}
  shelf(38,254);shelf(665,255);poly([[0,425],[303,353],[652,353],[960,425],[960,600],[0,600]],grad(0,350,0,600,['#80766d','#ac9b83','#746b65']));for(let x=-300;x<1300;x+=115)line([[480+(x-480)*.3,350],[x,600]],'#645d6480',2);
  // Rug, pedestal, crystal.
  poly([[305,462],[664,462],[820,600],[148,600]],'#756579','#a38b96');poly([[337,481],[631,481],[743,582],[228,582]],'#938198','#c4a9a6');for(let j=0;j<10;j++)line([[250+j*48,573],[300+j*38,490]],'#a6949e60');
  stone(126,332,96,19);stone(146,351,54,78);stone(127,429,94,16);
  if(has(s,'crystal','LUMINOUS'))glow(174,250,132,'#cce5e28a');
  poly([[174,181],[138,248],[146,298],[174,318],[211,248]],has(s,'crystal','LUMINOUS')?'#9ad3d1':'#596f7b','#c4dbd7');poly([[174,181],[138,248],[174,266]],'#c2dfdf');poly([[174,266],[211,248],[174,318]],'#7799a4');
  // Brass plaque over shelf.
  box(710,165,156,105,'#8b7560','#e1c5a0');box(720,175,136,85,'#c5ab7d','#655c59');
  for(let y=191;y<246;y+=13)line([[735,y],[840-rand()*25,y]],has(s,'plaque','LEGIBLE')?'#5d5046':'#b6a080',has(s,'plaque','LEGIBLE')?2:5);
  // Desk and lamp. Light is localized on the paper.
  poly([[339,342],[650,342],[747,478],[281,478]],grad(280,340,747,478,['#755e53','#c1a487','#6f5d56']),'#524c50',3);box(290,478,448,18,'#63524c');for(let x of [312,689])box(x,496,20,70,'#64534d');
  if(has(s,'lamp','LUMINOUS')){glow(470,339,213,'#ffe1a4ad');oval(585,425,154,80,'#ffe4b242');}
  oval(456,378,37,9,'#827658','#d0bc94');line([[456,374],[456,256]],'#a8976d',10);
  poly([[427,251],[486,251],[506,294],[406,294]],has(s,'lamp','LUMINOUS')?'#f6d799':'#726a70','#c5ab86',3);oval(456,294,49,6,has(s,'lamp','LUMINOUS')?'#fff2bc':'#524d5c');
  // Manuscript, ink lines are readable only through LEGIBLE.
  poly([[515,388],[584,372],[638,386],[685,433],[595,450],[538,438]],'#f1e1b6','#88745b');line([[584,372],[595,450]],'#a8916f',4);
  for(let y=395;y<433;y+=9){line([[534+(y-395)*.25,y],[583,y-5]],has(s,'manuscript','LEGIBLE')?'#615343':'#b9a78e',has(s,'manuscript','LEGIBLE')?2:4);line([[602,y-3],[646+(y-395)*.6,y-1]],has(s,'manuscript','LEGIBLE')?'#615343':'#b9a78e',has(s,'manuscript','LEGIBLE')?2:4);}
  dust('#f1d9b537',190);
 }
 const v=c.createRadialGradient(480,290,280,480,290,600);v.addColorStop(0,'#192b3100');v.addColorStop(1,'#18242e55');box(0,0,W,H,v);
}
