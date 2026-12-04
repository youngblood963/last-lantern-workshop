/* DEVTEST Central roadside presentation. Existing encounter outcomes and rewards
 * still run through their native definitions and lifecycle guards. */
(()=>{
 'use strict';
 if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;

 const scenes={
  'early:44':{talk:{'QUESTION THE HUNTERS':'The tracker keeps looking south while the other two watch you. They seem unsure where their quarry went. Giving a direction is a separate decision.'}},
  'early:45':{talk:{'ASK ABOUT THE EMPLOYER':'ENFORCER > I’m paid to watch the pavement. If you’re looking for my employer, look at what used to be on my vest.'},
   look:{'OBSERVE THE FOUNTAIN':'The empty basin blocks the enforcer’s view of the shoulder. Sneaking uses that cover, but the open stretch beyond it is still exposed.'}},
  'east:41':{look:{'INSPECT THE LADDER':'The ladder starts outside the boars’ reach, but several rungs have pulled away from the wall. The lower store can be reached from ground level.'}},
  'east:0':{look:{'OBSERVE THE COMBINE':'It steers toward movement. The guidance panel is reachable from the side between passes. A distraction points its blades away; reaching in is still risky.'}},
  'east:6':{look:{'INSPECT THE HANGING VALVES':'The valves are strung together as a noise alarm. Rope can hold them apart. Ringing them will deliberately bring out the raiders.'}},
  'east:10':{after:{'INSPECT FLAGS':'If the hunters close in, you can turn their snare against them. The line is low, just below the flags.'}},
  'east:30':{talk:{'ASK THE GUARDS':'GUARD > Ten Bolts buys passage down this road. There’s no town behind the wall.'},
   look:{'OBSERVE THE WALL':'The mounted gun covers the toll lane. A break in the masonry gives you another route, or you can try to get close enough to sabotage the gun.'}},
  'east:26':{talk:{'ASK ABOUT THE TROPHIES':'COLLECTOR > The small bones go into blade teeth. Bigger ones make better plates. I’ll buy meat, too, if you have something you can trade.'}},
  'early:2':{after:{'INSPECT VENDING MACHINE':'The loose hinge gives you somewhere to pry. Smashing the glass reaches the same snack, but puts your hands in the broken glass.',
   'CHECK SERVICE BAY':'The service radio is on a loop. The drawer and vending machine are still available if you want supplies.'}},
  'early:3':{look:{'INSPECT THE SEDAN':'The cabin is accessible through the driver’s door. The trunk latch is jammed, and the stain beneath the car leads to the fuel line. Choose where to search.'}},
  'early:62':{talk:{'PEER THROUGH GAP':()=>player.flags.r18RabbitReleased?'The rabbit has retreated into the garden. Leave some room between yourself and the shed door.':'You can lift the rake without reaching for the rabbit. The garden is also accessible from outside.'}},
  'early:43':{talk:{'TALK TO ENID':'ENID > I used to make things people needed. Right now one sound piece of scrap would finish the bird’s wing. Pull it apart, and there’s no reason for me to stay.'}},
  'early:35':{look:{'INSPECT THE SHELVES':'The medical shelf has a binder of field dressings. A repair manual is wedged against an electronics case. The painted children’s shelf has a drawing tucked under its edge.'}},
  'early:41':{look:{'READ THE CHESS POSITION':()=>R18_CHESS_PUZZLES[r18PicnicScene().variant].setup+' Find a move that leaves the king no legal escape.'}},
  'east:17':{after:{'QUESTION THE CURATOR':'The Curator stays near the soldier. That armor is real, and taking it while he watches will be treated as theft.'}},
  'east:25':{after:{'INSPECT ARMORY CLUES':'The marks are in reading order: roster, journal, stencil. You can still try a combination or force the cache.'}},
  'east:21':{talk:{'TALK TO CLARA':'CLARA > My brother Daniel left to look for supplies. When he didn’t come back, I started checking this stretch myself.',
   'ASK ABOUT DANIEL':'CLARA > Daniel went toward the Factory. If you get there, ask around the loading and storage floors.'}},
  'east:65':{after:{'INSPECT THE TRUCK':'The cab is across open ground from the cargo doors. A confrontation would be deliberate; you can still withdraw.'},
   look:{'OBSERVE THE CARGO DOORS':'The butcher is watching the opening and has his cleaver in hand. You can inspect the truck from here, but he won’t let you search his cab.'}},
  'east:66':{after:{'READ THE CHALK WALL':'The cook wrote the recipe to stretch meat with vegetables. You can make it at a workbench; the pantry is a separate search.'}},
  'east:68':{look:{'VIEW THE WINDSHIELD':{item:'Damaged Corvette Windshield',text:'The glass has a repairable fracture. Opening the cabinet is what retrieves it for Murphy.',after:'EXAMINE THE BOOTPRINTS'}}},
  'east:69':{look:{'INSPECT THE MILEPOST':'The red cloth marks two ways into the same cache. Lift the lid from above for the dry bundle, or reach through the drainage slot from the side.'}},
  'east:70':{look:{'INSPECT THE BATTERY CRADLE':'The cradle is intact. The battery terminals and tool tray can be checked separately. If Murphy still needs a battery, recover it whole.',
    'VIEW THE CORVETTE BATTERY':{item:'Corvette Battery',text:'The battery still sits in its maintenance cradle. Use Recover Corvette Battery to claim it for Murphy.',after:'INSPECT THE BATTERY CRADLE',requires:'RECOVER CORVETTE BATTERY'}}},
  'early:58':{talk:{'SIT AND TALK':'WOMAN > I wait through the last departure. My daughter used to come home on that one.',
   'SAY THE BUSES ARE GONE':'WOMAN > I know. I still like sitting where people used to come home.'},
   look:{'ASK ABOUT THE YELLOW BUS':{text:'WOMAN > That’s my grandson’s drawing. He painted the bus yellow so I could spot it coming around the bend.',after:'READ THE TIMETABLE'}}},
  'early:24':{after:{'INSPECT THE BOOTS':'The scratched warning is for travelers using this checkpoint after dark. You can check the roadside without disturbing the memorial.'}},
  'early:31':{after:{'INSPECT MUSIC BOX':'The tune comes from the base. The horse itself is hollow, with a seam beneath the saddle. You can search it without climbing on.'}},
  'east:1':{look:{'OBSERVE THE GLASS FIELD':'The thicker sheets shift under weight. A tool can clear a route, or you can take the long detour around the glass.'}},
  'east:16':{talk:{'PLAY ALONG WITH THE ROUTE':'Pickens checks a route sheet with names beside the stops. The mannequins sit in those same seats.',
   'ASK ABOUT THE SIRENS':'PICKENS > After the sirens I kept the route going. I couldn’t get the children home. I remember which stop each one needed.'}},
  'east:32':{talk:{'JOIN THE PARADE':'The float drags on a bent bracket. The march can go on, but the repair would take one Scrap Metal.',
   'ASK ABOUT THE VICTORY':'The trumpeter remembers coming home. The driver remembers taking the scrapyard. Neither can name the enemy. They agree the march is worth keeping.'}},
  'east:78':{after:{'CHECK THE LOAD FROM A DISTANCE':'The axle is still square; it is the wheel that has slipped. Bracing it takes effort. Food would help the travelers even if you leave the cart alone.'}},
  'early:146':{look:{'OBSERVE THE LOOTERS':'Two strip the cart while a third watches the road. A threat may scatter them, but the lookout has a clear path to you if the bluff fails.'},
   peaceful:'The lookout gives ground. The others abandon the cart rather than risk getting trapped beside it.'},
  'early:147':{look:{'ASK WHAT THEY NEED':'HOLLOWED SURVIVOR > An Energy Bar. Something we can split. We’re hungry, not looking for a fight.'},
   peaceful:'They split the Energy Bar at the shelter door and leave the road clear.'},
  'early:148':{look:{'OBSERVE THE RACCOONS':'The raccoons keep circling back to the dumpster. The opposite sidewalk gets you past without crossing between them and their food.'},
   peaceful:'You cross to the empty sidewalk. The raccoons stay at the dumpster.'},
  'early:149':{look:{'OBSERVE THE UNDERPASS':'Bats are still pouring out of the broken tunnel. Waiting outside keeps you clear of their flight path.'},
   peaceful:'The last bats leave the tunnel mouth, and you pass after the swarm thins.'},
  'early:150':{talk:{'ASK TO PASS':'SQUATTER > Use the far side of the storefront. We don’t want anyone walking through the room where we sleep.'},
   peaceful:'The squatters move aside and point to the clear edge of the storefront.'},
  'early:151':{look:{'OBSERVE THE PARKING LOT':'The raiders watch the lanes between the cars. The outer row of wrecks gives you a path around their position.'},
   peaceful:'You follow the outer row of wrecks and pass without entering the raiders’ lane.'},
  'early:152':{talk:{'TALK':'SHOPKEEPER > Travelers go around the boarded window. The last people who came straight to the door wanted the shop, not directions.'},
   peaceful:'The owner lowers the gun. The sidewalk beside the shop is clear.'}
 };
 const replaces={'east:65':['INVESTIGATE THE CARGO','SEARCH THE CAB']};

 function scene(e){
  // The first prompt is assembled before showEncounter sets the encounter stage.
  const g=lanternState();
  if(!g?.pending||r10Geography()!=='CENTRAL'||currentEncounter()!==e)return null;
  const row=RoadLifecycle.entry(e);
  if(row?.classification!=='REGIONAL'||!row.regions.includes('CENTRAL'))return null;
  return scenes[row.id]||null;
 }
 function extra(data,e){
  return Object.entries(data.look||{}).filter(([,entry])=>
   !entry.after||EncounterInteraction.seen(e.title,entry.after));
 }
 for(const [id,data] of Object.entries(scenes)){
  if(!data.look&&!data.talk)continue;
  const e=RoadScenarioRegistry.regionalById.get(id)?.encounter;
  if(!e)continue;
  const prompt=e.prompt;
  e.prompt=function(){
   const base=prompt?.call(this)||this.choices;
   if(!scene(this))return base;
   const labels=base.split(/\s{2,}/).filter(label=>
    !replaces[id]?.includes(label)&&
    !(id==='east:21'&&player.flags.r18DanielQuest==='done'&&data.talk?.[label])&&
    !(id==='early:43'&&player.flags.r18EnidSculptureLost&&data.talk?.[label])&&
    !(id==='east:16'&&player.flags.r18PickensResolved&&label==='FIGHT MR PICKENS'));

   const additions=extra(data,this).filter(([,entry])=>!entry.requires||labels.includes(entry.requires));
   // Keep departure last, including on mobile. Empty slots leave room for road markers.
   const index=labels.findIndex(label=>RoadLifecycle.leaving(label));
   labels.splice(index<0?labels.length:index,0,...additions.map(([label])=>label));
   return labels.join('   ');
  };
 }
 function portrait(name,description){
  if(!GraphicalUI.active()||document.querySelector('dialog[open]'))return;
  const art=globalThis.Route127ItemArtwork?.lookup({name,qty:1});
  if(!art)return;
  const focus=document.activeElement;
  const dialog=GraphicalUI.node('dialog','r127-central-inspection traveler-overlay');
  dialog.setAttribute('aria-label',name);
  const detail=GraphicalUI.node('section','traveler-detail');
  detail.append(GraphicalUI.node('h2','',name));
  const frame=GraphicalUI.node('div','traveler-art r127-item-portrait');
  const image=GraphicalUI.node('img');
  image.alt=name;
  image.src=globalThis.LastLanternArtwork?.resolve(art.url,document.baseURI)??art.url;
  frame.append(image);
  detail.append(frame,GraphicalUI.node('p','',description));
  const close=GraphicalUI.button('Back to encounter',()=>dialog.close(),'traveler-button');
  detail.append(close);
  dialog.append(detail);
  dialog.addEventListener('close',()=>{dialog.remove();if(focus?.isConnected)focus.focus();},{once:true});
  document.body.append(dialog);
  dialog.showModal();
  close.focus();
 }
 globalThis.Route127CentralEncounters=Object.freeze({
  requested(e,input){
   const data=scene(e);
   return data&&[...Object.keys(data.talk||{}),...Object.keys(data.look||{})]
    .find(label=>choiceCommand(label)===input);
  },
  information(e,label){const data=scene(e);return !!(data?.talk?.[label]||data?.look?.[label]);},
  inspect(e,label){
   const entry=scene(e)?.look?.[label];
   if(!entry)return false;
   const text=typeof entry==='function'?entry():entry.text||entry;
   add(text,'system');
   if(entry.item)portrait(entry.item,text);
   return true;
  },
  describe(e,label){
   const data=scene(e),text=data?.talk?.[label]||data?.after?.[label];
   if(text)add(typeof text==='function'?text():text,'system');
  },
  peaceful(e){return scene(e)?.peaceful;}
 });
})();
