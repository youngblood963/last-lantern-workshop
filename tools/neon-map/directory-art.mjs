// Positions are measured against the unchanged 1536 × 1024 concept plans.
import {mall} from '../../neon-in-the-snow/devtest/data/mall.mjs';

const rows={
 1:[[[265,338,411,479,547,612],290,113],[[265,338,411,479,547,612],463,100],[[924,993,1062,1130,1200,1274],290,113],[[924,993,1062,1130,1200,1274],463,100]],
 2:[[[286,361,440,516,589,661],341,102],[[259,341,418,494,571,657],583,94],[[894,972,1046,1118,1191,1265],341,102],[[897,976,1053,1128,1203,1279],583,94]]
};
const colors=['#ebcca6','#f4d98f','#f2b8b5','#f3d5a6','#efbcad'];
const escape=value=>String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function plate(x,y,w,h,content,style=''){
 return `<div class="plate" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${content}</div>`;
}
function name(id){return escape(mall[id].name);}
function boxes(floor){
 return rows[floor].flatMap(([positions,y,height],section)=>positions.slice(0,5).map((x,i)=>{
  const id=floor*100+section*5+i+1;
  return plate(x+2,y+2,positions[i+1]-x-4,height-4,
   `<strong>${id}</strong><span>${name(id)}</span>`,
   `background:${colors[(section+i)%colors.length]};flex-direction:column;gap:4px;font:700 10.5px/1.14 'DejaVu Sans',sans-serif;`);
 })).join('');
}
function listing(floor){
 const ground=floor===1;
 const starting=ground?[46,277,490,716]:[57,313,575,817];
 return starting.map((x,col)=>{
  const heading=Array.from({length:5},(_,row)=>{
   const id=100*floor+5*col+row+1;
   return `<div class="entry"><b>${id}</b><span>${name(id)}</span></div>`;
  }).join('');
  return plate(x,ground?853:844,ground?(col===3?210:208):(col===3?226:222),ground?132:140,
   heading,'background:#f7dfb7;display:block;padding:2px 3px;');
 }).join('');
}
function plaque(id,x,y,w,h,style=''){
 return plate(x,y,w,h,name(id),'background:#f2d6a4;border:1px solid #7b4c2c;border-radius:4px;'+style);
}
function groundCommon(){
 const food=['burger','citrus','pizza','taco','kitchen','sandwich'];
 return food.map((id,i)=>plaque(id,957+70*i,681,68,56,'font-size:10px;border:0;background:#f5d78e;')).join('')+
  plaque('west1',300,421,150,22)+plaque('east1',1055,421,150,22)+
  plaque('westescalator',609,444,106,22,'font-size:10px;')+plaque('eastescalator',832,444,105,22,'font-size:10px;')+
  plaque('fountain',706,495,123,17,'font-size:10px;')+plaque('restrooms1',1388,732,107,25,'font-size:10px;')+
  plate(956,916,166,30,'','background:#f7dfb7;');
}
function upperCommon(){
 return plaque('arcade',76,601,163,68,'background:#611c67;color:#ffe5c0;border:1px solid #ff9c47;font-size:16px;')+
  plaque('west2',350,469,142,23)+plaque('east2',1042,469,142,23)+
  plaque('balcony',700,449,139,97,'font-size:14px;background:#efe1bc;')+
  plaque('restrooms2',875,216,115,22,'font-size:10px;')+plaque('service2',1090,216,224,24)+
  plaque('westescalator',532,514,97,23,'font-size:10px;')+plaque('eastescalator',906,514,98,23,'font-size:10px;');
}
export function directoryArt(floor,original){
 return `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;width:1536px;height:1024px;color:#28180e;font:700 13px/1.13 "DejaVu Sans",sans-serif}
  img{display:block;width:1536px;height:1024px}.plate{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;padding:3px}
  strong{font-size:16px}.entry{display:flex;align-items:center;gap:8px;text-align:left;height:25px;font-size:11px;line-height:1.05}.entry b{min-width:32px;font-size:14px}
 </style><img src="${escape(original)}" alt="">${boxes(floor)}${listing(floor)}${floor===1?groundCommon():upperCommon()}`;
}
