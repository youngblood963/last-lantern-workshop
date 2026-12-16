// Presentation-only hit regions. Original sprite/background placement is never changed.
// Keys are stable target IDs; bounds follow the visible feature in scene percentages.
const arrows = {
 street:{yard:[0,15,17,29]},
 yard:{backyard:[0,74,25,17]},
 bedroom:{living:[86,70,14,28]},
 basement:{living:[0,0,21,94]},
 graveyard:{meadow:[25,86,44,14]},
 'cottage-front':{graveyard:[34,86,34,14]},
 meadow:{'cathedral-exterior':[65,45,14,28],graveyard:[35,85,30,15]},
 'cathedral-interior':{'cathedral-exterior':[31,85,18,15]},
 sacristy:{'cathedral-interior':[87,48,13,36]},
 'cornfield-road':{'farm-road':[49,37,25,34]},
 'farm-road':{'cornfield-road':[34,86,32,14]},
 'farm-porch':{'farm-road':[31,85,33,15],'farm-interior':[46,47,17,25]},
 'farm-barn':{'farm-porch':[1,76,18,20]},
 'farm-backyard':{'farm-interior':[63,25,12,29],'farm-basement':[31,57,22,27]},
 'farm-woods':{'farm-tower':[59,58,22,19]},
 'farm-tower':{'farm-study':[42,19,18,27],'farm-woods':[38,85,27,15]},
 'farm-study':{'farm-tower':[72,54,14,38]},
 'factory-front':{'factory-gate':[43,80,18,20]},
 'factory-rear':{'factory-parking':[23,50,19,22]},
 'factory-parking':{'factory-rear':[8,39,20,23]},
 'marionette-stage':{'carousel-rear':[74,37,13,27]},
 funhouse:{'carnival-midway':[17,79,16,21]},
 'six-boiler':{'six-kitchen':[58,31,20,37],'six-storage':[87,16,12,29]},
};

const targets = {
 study:{'env-study-desk-books-29-39':[29,33,10,10],'chest-key':[37,38,11,14],'study-opening':[89,64,10,15]},
 street:{'env-street-streetlamp-17-8':[17,7,7,47],'env-street-picket-fence-0-45':[0,44,8,14]},
 yard:{'env-yard-tire-swing-13.5-60':[11.5,57,9,16]},
 living:{book:[41,59,13,14]},
 bedroom:{'env-bedroom-rocking-horse-87-48':[86,42,10,28]},
 basement:{box:[32,55,14,18]},
 kitchen:{'env-kitchen-refrigerator-drawing-7-18':[7,18,13,18]},
 backyard:{'env-backyard-rope-swing-69-40':[67,37,9,21],'env-backyard-rope-swing-69-54':[66.5,47,11,13]},
 porch:{elbow:[46,41,13,13]},
 'cemetery-entrance':{toy:[67.5,68,11,15],toe:[10.5,82,10,13]},
 'cottage-rear':{rib:[22.5,80,10,14],'env-cottage-rear-woodpile-17-61':[16,61,7,22]},
 'cottage-interior':{teddy:[79,70,12,14]},
 mausoleum:{'env-mausoleum-stone-bench-19-58':[17,52,14,10]},
 meadow:{jaw:[12,76,12,13],'env-meadow-pathside-rock-4-69':[2,67,12,20],'env-meadow-cleared-arch-73-32':[70,29,13,15]},
 'cathedral-exterior':{'env-cathedral-exterior-stone-bench-17-70':[16,68,13,14]},
 'cathedral-interior':{'env-cathedral-interior-wooden-pew-24-66':[23,64,12,14]},
 sacristy:{'env-sacristy-book-stack-62-80':[62,80,13,17]},
 'cathedral-rooftop':{'env-cathedral-rooftop-stone-balustrade-48-65':[88,69,11,19],bucket:[59,77,9,15]},
 'moonlit-dock':{'env-moonlit-dock-mooring-post-94-69':[92,66,8,23]},
 'under-bridge':{'env-under-bridge-barrels-and-crates-12-55':[10,55,13,24]},
 'cornfield-road':{'dog-bone':[56,69,14,14],'env-cornfield-road-fence-post-76-43':[76,42,8,30]},
 'farm-road':{'env-farm-road-windmill-92-4':[90,3,10,19]},
 'farm-porch':{'env-farm-porch-porch-lantern-42-37':[47,34,9,13],'env-farm-porch-porch-rail-67-57':[67,56,13,14]},
 'farm-barn':{'gloves-box':[28.5,73.5,13,16],'env-farm-barn-hay-bales-0-61':[0,59,16,14]},
 'farm-backyard':{stick:[54,70,19,14],'env-farm-backyard-open-cellar-doors-18-62':[18,60,12,13]},
 'farm-woods':{'env-farm-woods-woodland-puddles-53-77':[58,72,15,14],'env-farm-woods-fallen-branch-5-75':[4,73,15,15],'nest-mirror':[22,9,8,11]},
 'farm-tower':{'env-farm-tower-high-window-48-5':[46.5,3.5,7,15],'env-farm-tower-tower-masonry-23-69':[21,67,9,15]},
 'farm-study':{'env-farm-study-arched-window-49-15':[47,13,9,27]},
 'factory-gate':{'env-factory-gate-tree-roots-5-80':[4,84,15,13],'env-factory-gate-fence-post-after-crossing-69-45':[67,43,8,36]},
 'factory-front':{'env-factory-front-round-window-52-5':[50,3,12,14],'env-factory-front-wooden-crate-7-77':[6,75,13,15]},
 'factory-rear':{'empty-bottle':[29,74,10,15]},
 'factory-basement':{'env-factory-basement-pipework-40-6':[39,4,15,14],glue:[53,44,10,13]},
 'marionette-stage':{'prop-chain':[28,54,13,14],'winding-crank':[44,52,10,14]},
 'six-entrance':{'env-six-entrance-stone-pillar-beside-the-arch-43-51':[41,49,8,27]},
 'six-side':{'env-six-side-wall-lantern-71-29':[68.5,27,7,20],'doggie-door':[78,48,11,16]},
 'six-kitchen':{'env-six-kitchen-hanging-cookware-73-12':[72,10,14,13],'six-grapes':[60,44,12,14],'six-dog-biscuit':[22,46,11,15],'env-six-kitchen-wooden-countertop-53-51':[50,49,9,13]},
 'six-den':{'six-deflated-ball':[34,69,12,15],'six-bedroom-key':[61,50.2,11,15]},
 'six-grand-hall':{'env-six-grand-hall-stone-bench-14-67':[13,64,15,14]},
 'six-boiler':{'six-rubber-patch':[84,47,13,15],'forge-plaque':[22,42,8,12],'boiler-control':[11,33,11,23]},
 'six-storage':{'six-rusted-key':[59.5,42,12,15]},
 'six-upper':{floorboard:[71,82,18,14],'env-six-upper-wall-column-82-17':[82,17,7,42]},
 'six-caretaker':{'stone-button':[65,36,11,15]},
 'six-bathroom':{'six-empty-glass':[57,46,9,14],'env-six-bathroom-washbasin-57-50':[54,59,12,13]},
 'six-study':{'env-six-study-desk-37-53':[36,55,14,13]},
 'six-garden':{'env-six-garden-fountain-72-39':[71,37,11,15],soil:[56,60,23,13],'six-flower-bulb':[72,61,10,14]},
 'six-tower':{'env-six-tower-stair-rail-42-52':[46,50,15,14]},
 'six-rooftop':{'env-six-rooftop-battlement-rail-8-56':[7,49,15,13],'env-six-rooftop-restored-crossing-wood-web-or-adhesion--36-69':[35,67,24,14],'env-six-rooftop-restored-crossing-stone--36-69':[35,67,24,14]},
};
export function interactionBounds(state,id,bounds) {
 const room=state.room;
 if(room==='farm-interior' && id==='env-farm-interior-rocking-chair-16-68')return state.acquired.includes('shawl')?[10,66,13,27]:[16,80,10,14];
 if(room==='farm-tower' && id==='tower' && state.story.farm?.towerAccess)return [30,47,45,37];
 if(room==='farm-basement' && id==='bonnet')return state.story.farm?.windowOpen?[bounds[0]-1,bounds[1]-1,bounds[2]+2,bounds[3]+3]:[bounds[0]-1,bounds[1]-2,bounds[2]+2,bounds[3]+4];
 if(room==='factory-interior' && id==='cog')return [bounds[0]-2,bounds[1]-2,bounds[2]+4,bounds[3]+4];
 return targets[room]?.[id]??bounds;
}
export function navigationBounds(state,destination,bounds) {return arrows[state.room]?.[destination]??bounds;}
export const interactionGeometryInventory=()=>({arrows:Object.values(arrows).reduce((n,v)=>n+Object.keys(v).length,0),targets:Object.values(targets).reduce((n,v)=>n+Object.keys(v).length,0)+4});

// Keep the broad wall ability region while reserving the visible rubber patch.
// Even with a wall ability selected, the patch itself cannot be mistaken for masonry.
export function interactionClip(state,id,bounds) {
 // Trace the sky around the cathedral silhouette; the bridge/lake lookout to the
 // right remains generous while the roof, gargoyle and navigation stay distinct.
 if(state.room==='cathedral-rooftop'&&id==='roof-flight')return 'polygon(0 0,100% 0,100% 100%,73% 100%,63% 93%,59% 76%,55% 69%,48% 66%,41% 72%,34% 64%,32% 33%,26% 22%,20% 68%,14% 70%,8% 67%,7% 43%)';
 if(state.room==='cathedral-rooftop'&&id==='roof-flight-west')return 'polygon(0 0,22% 0,22% 12%,35% 12%,40% 53%,48% 82%,57% 56%,66% 35%,73% 40%,79% 79%,84% 96%,92% 89%,100% 89%,100% 100%,83% 100%,70% 92%,57% 100%,37% 100%,14% 35%)';
 if(state.room==='six-rooftop'&&id==='sky')return 'polygon(0 0,100% 0,100% 80%,95% 80%,92% 42%,90% 80%,66% 80%,64% 91%,53% 100%,44% 100%,34% 89%,20% 83%,13% 86%,8% 50%,5% 87%,0 87%)';
 if(state.room!=='six-boiler'||id!=='basement-wall'||state.acquired.includes('six-rubber-patch'))return null;
 const [x,y,w,h]=bounds;
 const [px,py,pw,ph]=targets['six-boiler']['six-rubber-patch'];
 const left=(px-x)/w*100, top=(py-y)/h*100, right=(px+pw-x)/w*100, bottom=(py+ph-y)/h*100;
 return `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${left}% ${top}%,${right}% ${top}%,${right}% ${bottom}%,${left}% ${bottom}%,${left}% ${top}%,0 0)`;
}
