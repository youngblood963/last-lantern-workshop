/* DEVTEST presentation. Read the road graph and use the existing map overlay. */
(()=>{
 'use strict';
 if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;

 const roadStages=new Set(['lanternRoad','encounter','wandererRoad','combat','combatItems','r6Road','between','turnComplete','questRoadComplete','zeroTurns']);
 const compass=['east','southeast','south','southwest','west','northwest','north','northeast'];
 const boards=['east','east','south','west','west','west','north','east'];
 const labels=Object.freeze({
  house:'OLD HOUSE','northern-ridge':'NORTH RIDGE','west-ridge':'WEST RIDGE','east-ridge':'EAST RIDGE',
  'abandoned-motel':'MOTEL','scavenger-camp':'CAMP','old-service-junction':'SERVICE JCT',
  'trade-junction':'TRADE JCT',solace:'SOLACE','old-service-road':'SERVICE RD','trade-route':'TRADE ROUTE',
  'works-junction':'WORKS JCT','arena-east-junction':'E ARENA JCT','iron-pit-arena':'IRON PIT',
  'arena-lower-junction':'LOWER ARENA','scrap-yard':'SCRAP YARD','industrial-road':'INDUSTRIAL RD',
  'industrial-junction':'INDUSTRIAL JCT','east-coast-junction':'E COAST JCT','factory-west':'W FACTORY JCT',
  factory:'FACTORY','factory-east':'E FACTORY JCT',lowlands:'LOWLANDS','west-coast-junction':'W COAST JCT',
  'broken-bridge':'BROKEN BRIDGE','west-harbor-approach':'WEST HARBOR','east-coast-lower':'COAST ROAD',
  'watchtower-ruins':'WATCHTOWER','east-harbor-approach':'EAST HARBOR','boulder-junction':'BOULDER JCT',
  seaport:'SEAPORT','motel-interior-junction':'INTERIOR JCT','east-highway-junction':'E HIGHWAY JCT',
  'solace-upper-junction':'UPPER HWY JCT'
 });
 const aliases={'Cemetery of Tires':'CEMETERY','Station Nine':'STATION 9','St. Mercy Hospital':'HOSPITAL',Hospital:'HOSPITAL'};
 const roadLabel=(id,name)=>labels[id]??aliases[name]??name.toUpperCase();
 function texture(part){
  const url=new URL('../devtest/assets/ui/wood-road-'+part+'.webp',document.baseURI).href;
  return globalThis.LastLanternArtwork?.resolve(url)??url;
 }
 const point=(edge,step)=>lanternVisualEdgePoint(edge,step);

 function bearing(edge,step,direction){
  const end=edge.distanceTurns;
  // Compare points along the mapped geometry, with a one-sided sample at endpoints.
  const from=point(edge,step);
  const next=Math.min(end,Math.max(0,step+direction));
  const previous=Math.min(end,Math.max(0,step-direction));
  const a=next===step?point(edge,previous):from,b=point(edge,next);
  const v=LANTERN_MAP_VISUAL;
  const angle=Math.atan2((b[1]-a[1])*v.height,(b[0]-a[0])*v.width);
  return (Math.round(angle/(Math.PI/4))+8)%8;
 }

 function nearestSettlement(start,excludedEdge){
  const distances=new Map([[start,0]]);
  const settled=new Set();
  while(true){
   let node=null,turns=Infinity;
   for(const [id,cost] of distances)if(!settled.has(id)&&cost<turns){node=id;turns=cost;}
   if(!node)return null;
   if(LG_NODES[node].kind==='settlement')return {node,turns};
   settled.add(node);
   for(const edge of lanternConnections(node)){
    if(edge.id===excludedEdge||!lanternAllowed(edge))continue;
    const next=lanternOther(edge,node),cost=turns+edge.distanceTurns;
    if(cost<(distances.get(next)??Infinity))distances.set(next,cost);
   }
  }
 }

 function signs(g){
  if(!g)return [];
  const active=LG_EDGES[g.currentEdgeId];
  if(active){
   if(!lanternAllowed(active)||!Number.isInteger(g.stepIndex))return [];
   const step=Math.max(0,Math.min(active.distanceTurns,g.stepIndex));
   const sides=[{endpoint:active.a,turns:step,direction:-1},{endpoint:active.b,turns:active.distanceTurns-step,direction:1}];
   const data=sides.map(side=>{
    const beyond=LG_NODES[side.endpoint].kind==='junction'?nearestSettlement(side.endpoint,active.id):null;
    return {
     ...side,
     node:beyond?.node??side.endpoint,
     onward:beyond?.turns??0,
     bearing:bearing(active,step,side.direction),
     heading:g.direction===side.direction
    };
   });
   if(data[0].node===data[1].node){
    const a=data[0],b=data[1];
    const duplicate=a.endpoint===a.node?b:b.endpoint===b.node?a:a.turns+a.onward<=b.turns+b.onward?b:a;
    duplicate.node=duplicate.endpoint;
    duplicate.onward=0;
   }
   return data.map(side=>({node:side.node,via:side.node===side.endpoint?null:side.endpoint,
    turns:side.turns+side.onward,bearing:side.bearing,heading:side.heading}));
  }
  const node=LG_NODES[g.nodeId];
  if(!node||!['junction','exterior','site'].includes(node.kind))return [];
  return lanternConnections(node.id).filter(lanternAllowed).map(edge=>({
   node:lanternOther(edge,node.id),turns:edge.distanceTurns,
   bearing:bearing(edge,node.id===edge.a?0:edge.distanceTurns,node.id===edge.a?1:-1),heading:false
  })).sort((a,b)=>((a.bearing+2)%8)-((b.bearing+2)%8));
 }

 function visible(g,page,recruitOrigin){
  if(!g)return false;
  if(page==='lanternNode')return !g.currentEdgeId;
  if(!g.currentEdgeId)return false;
  if(page==='port55Recruit')return recruitOrigin==='wandererRoad';
  if((page==='combat'||page==='combatItems')&&(!g.pending||!['encounter','roadWanderer','bountyHunter'].includes(combatState?.source)))return false;
  return roadStages.has(page);
 }

 let rail,button,classicRail,positionKey='',rows=[];
 function makeRail(classic=false){
  const root=document.createElement('div');root.className='r127-road-sign-rail'+(classic?' is-classic':'');
  const board=document.createElement('button');board.className='r127-road-sign-board';
  board.type='button';board.title='Open world map';
  board.addEventListener('click',()=>openInterface('map'));
  root.append(board);
  return root;
 }
 function compose(board,entries){
  board.style.setProperty('--road-count',entries.length);
  const post=document.createElement('img');
  post.className='r127-road-post';post.alt='';post.draggable=false;post.src=texture('post');
  const stack=document.createElement('span');stack.className='r127-road-stack';stack.setAttribute('aria-hidden','true');
  for(const row of entries){
   const sign=document.createElement('span');sign.className='r127-road-sign';sign.dataset.direction=boards[row.bearing];
   if(row.heading)sign.classList.add('is-heading');
   const plate=document.createElement('img');plate.className='r127-road-plank';plate.alt='';plate.draggable=false;
   plate.src=texture(boards[row.bearing]);
   const label=document.createElement('span');label.className='r127-road-lettering';
   const name=roadLabel(row.node,LG_NODES[row.node].name);
   label.textContent=name+' '+row.turns+'T';
   if(row.bearing%2){
    const arrow=document.createElement('i');arrow.className='r127-road-diagonal';
    arrow.style.setProperty('--bearing-angle',(row.bearing*45)+'deg');label.prepend(arrow);
   }
   label.classList.toggle('is-long',label.textContent.length>15);
   sign.append(plate,label);stack.append(sign);
  }
  board.replaceChildren(post,stack);
 }
 function draw(root,entries){
  const board=root.firstElementChild;
  board.setAttribute('aria-label','Open world map. '+entries.map(row=>
   LG_NODES[row.node].name+', '+row.turns+' travel turns '+compass[row.bearing]+
   (row.via?' via '+LG_NODES[row.via].name:'')+(row.heading?', current travel direction':'')).join('; '));
  compose(board,entries);
 }
 function place(board,{x=100,y=100,scale=1}={}){
  board.style.setProperty('--road-x',x/100);
  board.style.setProperty('--road-y',y/100);
  board.style.setProperty('--road-scale',Math.max(.65,Math.min(1.5,scale)));
 }
 function preview(board){
  board.classList.add('r127-road-sign-board','is-editor');
  compose(board,[
   {node:'solace',bearing:4,turns:4},{node:'factory',bearing:0,turns:11},
   {node:'abandoned-motel',bearing:6,turns:8},{node:'seaport',bearing:2,turns:17}
  ]);
 }

 function placeOnRoad(figure,setting){
  if(rail.parentElement!==figure){rail.classList.remove('has-clearance');figure.append(rail);}
  place(button,setting);
  const blockers=[...figure.querySelectorAll('.r127-layout-unit:not(.r127-layout-background),.r127-live-wanderer-road,.gfx-art-caption')];
  const collides=()=>{
   const sign=button.getBoundingClientRect();
   return blockers.some(node=>{
    if(getComputedStyle(node).visibility==='hidden')return false;
    const box=node.getBoundingClientRect();
    return box.width>0&&box.height>0&&sign.left<box.right&&sign.right>box.left&&sign.top<box.bottom&&sign.bottom>box.top;
   });
  };
  if(!collides())return;
  place(button,{...setting,x:(setting?.x??100)>50?0:100,y:Math.min(setting?.y??100,80)});
  if(!collides())return;
  rail.classList.add('has-clearance');
  figure.after(rail);
  place(button,setting);
 }
 
 function sync(e){
  if(!e)return;
  const g=lanternState();
  const key=visible(g,stage,player.flags.portHireOffer?.origin)?
   JSON.stringify([g.nodeId,g.currentEdgeId,g.stepIndex,g.direction,player.flags.portRoadCleared]):'';
  const changed=positionKey!==key;
  if(changed){positionKey=key;rows=key?signs(g):[];}
  if(!rail&&rows.length){
   rail=makeRail();button=rail.firstElementChild;
   e.figure.append(rail);
   classicRail=makeRail(true);
   e.classic.before(classicRail);
  }
  if(!rail)return;
  const graphics=!e.frame.hidden;
  rail.hidden=!rows.length||!graphics||e.figure.hidden;
  classicRail.hidden=!rows.length||graphics;
  if(!rows.length)return;
  if(changed){draw(rail,rows);draw(classicRail,rows);}
  const layouts=globalThis.Route127CombatLayouts;
  const device=matchMedia('(max-width: 760px)').matches?'phone':'desktop';
  const region=route127CurrentRegion(g);
  const setting=layouts?.get('ui:road-sign','approach',device,region)?.['0:wood-road-post.webp'];
  if(!rail.hidden)placeOnRoad(e.figure,setting);
  place(classicRail.firstElementChild,setting);
 }

 const previous=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){const result=previous.apply(this,args);sync(this.element);return result;};
 globalThis.Route127RoadSigns=Object.freeze({signs,visible,place,preview,roadLabel});
 GraphicalUI.sync();
})();
