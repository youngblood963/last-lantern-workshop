/* DEVTEST presentation. Read the road graph and use the existing map overlay. */
(()=>{
 'use strict';
 if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;

 const roadStages=new Set(['lanternRoad','encounter','wandererRoad','combat','combatItems','r6Road','between','turnComplete','questRoadComplete','zeroTurns']);
 const bearings=['→','↘','↓','↙','←','↖','↑','↗'];
 const compass=['east','southeast','south','southwest','west','northwest','north','northeast'];
 const art=new URL('../devtest/assets/ui/dynamic-road-sign.webp',document.baseURI).href;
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
  const hosted=globalThis.LastLanternArtwork?.resolve(art)??art;
  board.style.setProperty('--road-sign-art','url("'+hosted+'")');
  root.append(board);
  return root;
 }
 function draw(root,entries){
  const board=root.firstElementChild;
  board.style.setProperty('--road-count',Math.min(entries.length,4));
  board.setAttribute('aria-label','Open world map. '+entries.map(row=>
   LG_NODES[row.node].name+', '+row.turns+' travel turns '+compass[row.bearing]+
   (row.via?' via '+LG_NODES[row.via].name:'')+(row.heading?', current travel direction':'')).join('; '));
  board.replaceChildren(...entries.map(row=>{
   const sign=document.createElement('span');sign.className='r127-road-sign';
   if(row.heading)sign.classList.add('is-heading');
   const arrow=document.createElement('span');arrow.className='r127-road-sign-arrow';arrow.textContent=bearings[row.bearing];
   const label=document.createElement('span');label.textContent=LG_NODES[row.node].name;
   const turns=document.createElement('span');turns.className='r127-road-sign-turns';turns.textContent='· '+row.turns+'T';
   sign.append(arrow,label,turns);
   return sign;
  }));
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
   e.main.insertBefore(rail,e.figure);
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
  const setting=layouts?.get('ui:road-sign','approach',device,region)?.['0:dynamic-road-sign.webp'];
  const x=setting?.x??50,y=setting?.y??50,scale=setting?.scale??1;
  for(const board of [button,classicRail.firstElementChild]){
   board.style.setProperty('--road-x',x/100);
   board.style.setProperty('--road-y',y/100);
   board.style.setProperty('--road-scale',Math.max(.65,Math.min(1.5,scale)));
  }
 }

 const previous=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){const result=previous.apply(this,args);sync(this.element);return result;};
 globalThis.Route127RoadSigns=Object.freeze({signs,visible});
 GraphicalUI.sync();
})();
