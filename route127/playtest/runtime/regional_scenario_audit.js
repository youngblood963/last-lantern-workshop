/* PLAYTEST regional roadside presentation. Existing encounter outcomes and rewards
 * still run through their native definitions and lifecycle guards. */
(()=>{
 'use strict';
 if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;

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
 const north={
  'early:29':{look:{'OBSERVE THE SALT LINE':'Footprints stop outside the circle. The note is under the chair. You can read it before deciding whether to sit or disturb the salt.'}},
  'east:23':{look:{'OBSERVE THE PACK':'The wolves watch the way you came. A ration can draw them off if you have one. Noise might scatter them, but it could bring the pack closer.'}},
  'east:12':{look:{'INSPECT THE QUARRY LIFT':'The Chain Swinger is under the hanging beam. The other two stand clear. Dropping it could take one out of the fight, but a miss gives the gang the opening.'}},
  'east:10':scenes['east:10'],
  'east:22':{look:{'OBSERVE THE SALT SLEDS':'Two guards keep the workers together. One watches the sleds while the other watches the road. Stepping forward to challenge the Saltmaster means facing both.'}},
  'east:14':{look:{'OBSERVE THE CUTTING MACHINE':'The cutter follows vibrations. The old tunnel is already buckling, and the emergency controls are reachable between passes. Neither approach guarantees a clean shutdown.'}},
  'east:26':scenes['east:26'],
  'early:3':scenes['early:3'],
  'east:13':{look:{
   'EXAMINE THE SCAVENGER':{text:'They are hurt and still conscious. A Bandage could help. The burning truck is a separate risk.',requires:'HEAL THE SCAVENGER'},
   'ASK ABOUT THE COINS':{text:'SCAVENGER > Two coins for 110 Bolts. I’m trying to get enough together to move on.',after:'EXAMINE THE SCAVENGER',requires:'BUY TWO COINS FOR 110 BOLTS'}
  }},
  'east:39':{talk:{'INTERROGATE SILAS':()=>player.flags.r18SilasOutcome?'':'The gear chest is in the other cage. Silas’ account leaves you free to release him, confront him or leave him where he is.'},
   after:{'INSPECT THE CAGES':'The chest hangs apart from Silas. Opening it and deciding what happens to him are separate choices.'}},
  'east:65':scenes['east:65'],
  'east:69':scenes['east:69'],
  'east:70':scenes['east:70'],
  'early:55':{look:{'TALK TO THE CAMP TRAVELER':{text:'TRAVELER > Potatoes are three Bolts. If you’re staying by the fire a while, the dry branches are the ones under the tarp.',requires:'BARTER FOR POTATO'}},
   after:{'READ THE CARVED NAMES':'The marks are on the sheltered side of the stump, facing the fire. The dry edge of the tarp is still worth checking.'}},
  'east:5':{look:{'INSPECT THE SPILLWAY':'The cable shudders when the water surges. Rope can serve as a safety line, and the old maintenance path goes around the broken crossing.'}},
  'east:15':{look:{'INSPECT THE CHAIN BRIDGE':()=>player.flags.r18ChainBridgeReinforced?'The handline is still anchored. The crossing is steadier and the shack remains separate.':'The handhold swings loose above the gorge. An installed Rope would stay on the bridge and make later crossings safer.'}},
  'east:40':{look:{'OBSERVE THE HERD':{text:'The herd bunches at the snag. You can clear the fence or guide them around the obstruction. Cutting the guardrail takes a suitable tool.',requires:'CLEAR THE SNAGGED FENCE'}}},
  'east:72':{after:{'INSPECT THE DISCOVERY':'The convoy markings are a lead, but the broken roadway does not establish an onward route.'}},
  'east:74':{look:{'VIEW THE LOOSE CLOTH':{item:'Cloth',text:'This is the piece hanging within reach of the concrete edge. Inspecting it leaves it in place. Pull it down if you want to take it.',after:'INSPECT THE SUPPORTS',requires:'PULL DOWN THE LOOSE CLOTH'}}},
  'east:75':{look:{'OBSERVE THE BEAR':'It has stopped to watch you. Backing away leaves it room. An attempt to scare it off could provoke a charge.'}},
  'early:140':{look:{'ASK ABOUT THE TOLL':'POACHER > Six Bolts to pass. Keep your hands where we can see them until you decide.'},
   peaceful:'The poachers count the six Bolts and open a path past their lookout.'},
  'early:141':{look:{'ASK WHO LIVES HERE':'SURVIVALIST > We do. We’ll let you past if you lower your weapon and keep away from the shelter.'},
   peaceful:'You lower your weapon. The survivalists clear the shoulder and watch you pass.'},
  'early:142':{look:{'OBSERVE THE LEDGE':'The animal is watching the path below its ledge. The open shoulder gives you room to withdraw without going beneath it.'},
   peaceful:'You give the lion room. It stays above the road while you pass below.'},
  'early:149':scenes['early:149']
 };
 const industrial={
  'early:22':{look:{'ASK ABOUT THE MEDICINE':'WRECKER > We have medicine. If you want some, make an offer. Keep your hands away from the packs.'}},
  'early:48':{after:{'INSPECT TRAPS':'The wire crosses the approach to the wreck. You can try to disable it, bargain with the claimant, or walk away.'}},
  'early:51':{look:{'OBSERVE THE CLEANER':'The brush keeps snagging in the pothole. You can wait for the battery, salvage the circuit, or try to repair the cleaner with Wire and Scrap Metal.'}},
  'east:6':scenes['east:6'],
  'east:14':north['east:14'],
  'east:57':{after:{'INSPECT THE FORKLIFT':'It turns to face the open lane. Luring it into the barrier would damage it before the fight, but the machine would still be running.'}},
  'east:60':{after:{'INSPECT THE DRONE':'Shooting the light requires a ranged weapon. The shipping containers offer cover if you need another way to engage.'}},
  'east:63':{look:{'OBSERVE THE FIRING LANE':'The sniper has a clear lane down the road. You can move into cover, try to flank, or withdraw before committing to a fight.'}},
  'early:14':{look:{'INSPECT THE CULVERT EDGE':'The moss is thick below the waterline. The coil near the lip can be reached from outside, while the deeper cache requires entering.'}},
  'early:27':{look:{'READ THE MAZE ENTRANCE':{text:'The rows of tires shift. Salvage and suitable tires are recovered through the maze. You can look over the entrance before entering.',requires:'ENTER TIRE MAZE'}}},
  'east:13':north['east:13'],
  'east:39':north['east:39'],
  'east:21':scenes['east:21'],
  'east:68':scenes['east:68'],
  'east:2':{look:{'INSPECT THE STACKED CONTAINERS':'The exposed container is easiest to reach. The sealed one takes more work, and the buried container sits under the most unstable weight.'}},
  'east:20':{look:{'ASK RIVET ABOUT THE CRUSHER':'RIVET > Buying scrap is six Bolts. I pay three. If you are here to clear the jam, keep your hands away from the feed belt until we stop it.'}},
  'east:70':scenes['east:70'],
  'east:71':{after:{'INSPECT THE WARNING':'You can work on the spring before opening the lid. Forcing it could release the mechanism into your hand.'}},
  'east:1':scenes['east:1'],
  'east:7':{look:{'INSPECT THE FUEL VALVE':{text:'The valve feeds the furnace. Shutting it off lets the brickwork cool before you hook the metal or reach for the locker.',requires:'SHUT DOWN FURNACE'}}},
  'east:73':{look:{'OBSERVE THE LEAK':'The service pouch hangs near the leaking valve. The dry upwind edge offers a way to reach it without entering the fumes.'}},
  'early:153':{look:{'READ THE PAYMENT DISPLAY':'The display still asks for five Bolts. The machine tracks anyone standing in the lane until they pay or withdraw.'}},
  'early:154':{look:{'OBSERVE THE WEB':'The spiders cluster where the web spans the ramp. The road edge is clear if you want to give the nest room.'},peaceful:'You go around the ramp. The web stays still as you pass.'},
  'early:155':{look:{'OBSERVE THE SMOKE':'The scavengers are tending the fire. Wait outside the smoke until the road clears, or approach them while they work.'},peaceful:'The smoke thins and you walk past the fire without interrupting their work.'},
  'early:156':{look:{'ASK THE HERMIT ABOUT PASSAGE':'HERMIT > One piece of Scrap Metal. Leave it at the fence and I’ll let you through.'},peaceful:'The hermit takes the Scrap Metal and steps aside from the fence.'},
  'early:157':{look:{'ASK ABOUT THE LOADING GATE':'ENFORCER > Show your hands and keep moving. The loading bay is ours.'},peaceful:'The enforcers wave you along the road once they see your empty hands.'},
  'early:158':{look:{'OBSERVE THE TORCH CREW':'Both torches are aimed at the girder. The concrete barrier between you and the crew offers a way past.'},peaceful:'You stay behind the barrier while the crew goes on cutting the girder.'},
  'early:159':{look:{'OBSERVE THE TANKER':'They are siphoning fuel and watching the hoses. Taking the fuel would bring them after you. You can still back away.'}},
  'early:181':{after:{'INSPECT THE MACHINERY':'The off switch lets you reach the controls. Following the chute instead leads beneath the falling brackets.'}},
  'early:182':{actions:{'INVESTIGATE HUMAN RESOURCES':['INVESTIGATE HUMAN RESOURCES','SALVAGE HR PACKING CLOTH']},
   look:{'INVESTIGATE HUMAN RESOURCES':'Blank reviews fill the tray. The stamp says SATISFACTORY ABSENCE. A patch of packing cloth sits beside it, still clean enough to salvage.'}},
  'early:183':{look:{'INSPECT THE CARD READER':'The reader still powers the latch. A badge could open it normally. Tampering takes Wire, and forcing the door could hurt your hand.'}},
  'early:184':{look:{'OBSERVE THE FLOODED BAY':'Power is still on under the water. The disconnect sits above the waterline and can be reached from dry floor.'}},
  'early:185':{look:{'READ THE PROJECTOR LABEL':'The reel is marked Emergency Training. You can watch it, search the room nearby, or remove the projector for parts.'}},
  'early:186':{look:{'OBSERVE THE CABLES':'The cable near the truck is still live. You can disconnect the generator first or risk crossing while the power is on.'}},
  'early:187':{look:{'VIEW THE WIRE BRACE':{item:'Wire',text:'One length of Wire can hold the corroded joint for a crossing. Viewing this example uses no Wire. The lower landing offers a bypass.',after:'INSPECT THE SUPPORTS',requires:'STABILIZE WITH WIRE'}}},
  'early:188':{look:{'INSPECT THE LEANING TRUCK':'The cargo doors press against a loose wall panel. You can check the cab for a key or secure the truck before opening it.'}},
  'early:189':{after:{'INSPECT MAINTENANCE RECORDS':'The marked isolation switch lets you salvage the robot while it sleeps. Reactivating it is a separate choice.'}},
  'early:190':{look:{'INSPECT THE TOOL CAGE':'The inventory terminal has a code lock. Look in the supervisor’s desk for the code, spend Wire to bypass it, or risk breaking the latch.'}},
  'early:191':{actions:{'SEARCH FOR SURVIVORS':['OPEN THE JAMMED SIDE DOOR']},
   look:{'LISTEN AT THE SIDE DOOR':'Someone shifts behind the door. The ledger and payment stash are still outside. Forcing the jammed door is a separate decision.'}},
  'early:192':{look:{'INSPECT THE HYDRAULIC LIFT':'The machinery is bearing down on Gideon. A repair needs Wire and Scrap Metal. Trying to lift it by hand risks letting it settle again.'}},
  'early:193':{look:{'READ THE TANKER MANIFEST':'The old delivery marks name a third settlement. Neither group in front of you has a clear claim to the original shipment.'}},
  'early:194':{actions:{'INVESTIGATE THE SIGNAL':['INVESTIGATE THE SIGNAL','APPROACH THE WARNING CABINET']},
   look:{'INVESTIGATE THE SIGNAL':'The whistle sounds whenever the security unit leaves its cradle. From here you can question the scavengers or watch the patrol before approaching the cabinet.'}},
  'early:195':{after:{'INVESTIGATE PAYROLL RECORDS':'Only the net amount is still in the tray. Claiming it would put you at odds with the others. A division can be negotiated first.'}},
  'early:196':{after:{'INVESTIGATE THE WORKERS':'One Wire is needed to disable the equipment. Fighting the security system is another way to stop the shift.'}},
  'early:197':{actions:{'SEARCH FOR A SAFER ROUTE':['TAKE THE MAINTENANCE LEDGE']},
   look:{'INSPECT THE RUNOFF':'The high ledge stays clear of the liquid and reaches the loose cable. Closing the valve exposes the dry stones leading to the toolbox.'}},
  'early:198':{look:{'OBSERVE THE SECURITY HOUNDS':'The hounds spread across the approach. They are already tracking you. Disabling them or fleeing carries risk even if you do not attack.'}}
 };
 const seaport={
  'east:57':industrial['east:57'],
  'east:60':industrial['east:60'],
  'east:62':{after:{'OBSERVE THE CONTAINER':'The service box is behind the swarm. The crabs are already spilling through the opening, so crossing to the box means engaging them.'}},
  'east:63':industrial['east:63'],
  'east:64':{after:{'INSPECT THE NEST':'The guardian holds the hollow beneath the drum. You can leave the equipment pouch there or fight to reach the wreckage.'}},
  'early:3':scenes['early:3'],
  'early:43':scenes['early:43'],
  'east:68':scenes['east:68'],
  'east:2':industrial['east:2'],
  'east:69':{look:{...scenes['east:69'].look,
   'VIEW THE WRAPPED BANDAGE':{item:'Bandage',text:'There is a dry Bandage in the common cache. Viewing it leaves the bundle in place. Either opening reaches the same cache.',after:'INSPECT THE MILEPOST',requires:'LIFT THE CACHE LID'}}},
  'east:54':{look:{'OBSERVE THE WASHOUT':'Water has hollowed out the ground beneath the guardrail. Testing the edge means putting weight on it. The wide path stays clear of the broken shoulder.'},
   after:{'INSPECT THE DISCOVERY':'The lookout silhouette marks a lead for Watchtower Ruins. It does not make the washed-out shoulder passable.'}},
  'east:73':industrial['east:73'],
  'east:159':{look:{'OBSERVE THE ROADSIDE WRECK':'The scavenger watches the open lane from beside the wreck. The lower side of the wreck offers a way past under cover, or you can back away.'}},
  'east:160':{look:{'OBSERVE THE SEARCH OPTIC':'The drone sweeps the open lane, then swings back toward the harbor. The roadside wreckage blocks its view if you choose to slip past.'}},
  'early:169':{look:{'ASK ABOUT PASSAGE':'PIRATE > Six Bolts gets you past the mooring rope. Keep your hands clear of it while you decide.'},
   peaceful:'The pirates take the six Bolts and lower the mooring rope so you can pass.'},
  'early:170':{look:{'ASK WHAT THEY CLAIM':'SCAVENGER > Just the wreck and what washes out of it. Leave it with us and we’ll clear the way.'},
   peaceful:'You leave the wreck to the scavengers. They step off the road and let you pass.'},
  'early:171':{look:{'OBSERVE THE GULLS':'The birds are diving at the food, not the road itself. Cover your pack and back away to keep your supplies out of reach.'}}
 };
 const causeway={
  'east:57':seaport['east:57'],
  'east:60':seaport['east:60'],
  'east:62':seaport['east:62'],
  'east:64':seaport['east:64'],
  'early:3':scenes['early:3'],
  'early:41':scenes['early:41'],
  'east:13':north['east:13'],
  'east:69':seaport['east:69'],
  'east:70':scenes['east:70'],
  'east:1':scenes['east:1'],
  'east:28':{look:{'OBSERVE THE LIME FOG':'The wind briefly clears the shoulder between gusts. You can wait, cover your face with carried Cloth, or risk the thicker dust to search the plant stash.'}},
  'east:54':seaport['east:54'],
  'east:73':seaport['east:73'],
  'east:78':scenes['east:78'],
  'east:158':{look:{'OBSERVE THE BOMBER':'The bomber keeps arguing with the dud. You can back away from here. Trying to calm them or slipping past could draw their attention and start a fight.'}},
  'east:159':seaport['east:159'],
  'east:160':seaport['east:160'],
  'early:171':seaport['early:171'],
  'early:191':{look:{'LISTEN AT THE SIDE DOOR':'A frightened person is moving behind the jammed door. The ledger and payment stash are still outside. Searching for survivors means opening the door.'},
   after:{'INVESTIGATE THE RECORDS':'The invoice gives you no reason to disturb the stash. You can look for survivors, leave the ledger, or decide what to do with it.'}}
 };
 const west={
  'east:23':north['east:23'],
  'early:37':{talk:{'KNOCK ON THE DOOR':'The spring can answer without anyone opening the door. The landing and the foundation are still yours to examine.'},
   look:{'VIEW THE CANVAS BAG':{item:'Cloth',text:'There is a usable canvas bag on the landing, but the boards sag. Searching the foundation avoids putting your weight on them.',after:'KNOCK ON THE DOOR',requires:'SEARCH THE LANDING'}}},
  'early:32':{actions:{'TALK TO PRISONER':['TALK TO PRISONER','HELP LISA LEAVE']},
   look:{'TALK TO PRISONER':{text:'LISA > Lisa Stevens. Someone blocked the freezer from outside. I can get myself down the road if you let me collect my pack.',requires:'HELP LISA LEAVE'}},
   after:{'INSPECT RESTAURANT':'Opening the freezer is a separate decision. You can still back away from the building.'}},
  'early:36':{after:{'LOOK FOR SNARES':'The lines lead to little bells. Avoiding them leaves the porch quiet. Provoking the collector is a separate choice.'}},
  'early:41':scenes['early:41'],
  'east:43':{look:{'READ THE ORCHARD SIGN':'The sign asks each traveler to take one apple. The broken fence can be reinforced with Scrap Metal, Wire or Rope.'}},
  'east:17':scenes['east:17'],
  'east:27':{look:{'INSPECT THE PUMP PLATFORM':{text:'The pump is above the waterline. Repairing it is separate from diving. The collection box remains below, and you can still leave from here.',requires:'DIVE WITHOUT ROPE'}}},
  'east:35':{after:{'QUESTION HARLAN':'Sarah is still here to question. Their accounts can be compared with the notebook.',
   'EXAMINE THE NOTEBOOK':'The entry is evidence you can use to expose Deke. You can still rescue Owen directly.'}},
  'east:4':{after:{'OBSERVE FROM THE ROAD':'They are heading into the hills. You can follow to see where they are going, offer to help with the coffin, or leave the procession alone.'}},
  'east:66':{after:scenes['east:66'].after,
   look:{'VIEW THE ROADHOUSE HASH':{item:'Roadhouse Hash',text:'The card shows how the cook stretched meat with vegetables. Viewing the dish claims nothing from the sealed pantry.',after:'READ THE CHALK WALL',requires:'PRY OPEN THE PANTRY'}}},
  'early:1':{look:{'ASK ABOUT THE GENERATOR':'SCAVENGER > Help me pull it clear and I can spare some Wire. The toolbox and the old utility cable are still where the rain uncovered them.'}},
  'early:53':{talk:{'RESPECT THE MEMORIAL':'Someone still leaves offerings beside the family photo. You can leave them undisturbed and move on when you are ready.'},
   look:{'READ THE MEMORIAL NOTE':{text:'The family asks travelers to remember Ella, Thomas and Mary. The photograph is marked “Our last summer together.”',after:'RESPECT THE MEMORIAL'}}},
  'early:28':{look:{'VIEW THE HONEY JAR':{item:'Wild Honey',text:'The honey is still in the hollow tree. You can examine it from here. Harvesting means reaching toward the hive, where the bees are active.',after:'INSPECT BEEKEEPER GEAR',requires:'HARVEST HONEY'}}},
  'east:20':industrial['east:20'],
  'early:55':north['early:55'],
  'early:24':scenes['early:24'],
  'early:31':scenes['early:31'],
  'east:15':north['east:15'],
  'east:16':scenes['east:16'],
  'east:32':scenes['east:32'],
  'east:40':north['east:40'],
  'east:72':north['east:72'],
  'east:74':north['east:74'],
  'east:75':north['east:75'],
  'east:78':scenes['east:78'],
  'early:143':{look:{'OBSERVE THE VULTURES':'The birds crowd the carcass. Their attention stays there as long as you give them a wide berth.'},peaceful:'You leave the carcass to the vultures and pass along the far shoulder.'},
  'early:144':{look:{'OBSERVE THE BADGERS':'They keep circling the same patch of ground. The long way around keeps you clear of the spot they are defending.'},peaceful:'You follow the long path outside the badgers’ territory.'},
  'early:145':{look:{'OBSERVE THE HERD':'The buck stands between you and the animals. He watches you while the herd finishes crossing.'},peaceful:'You wait outside the buck’s reach until the last of the herd crosses.'},
  'early:149':scenes['early:149'],
  'early:172':{look:{'ASK WHAT THE FAMILY NEEDS':'The vehicle needs Wire and Scrap Metal to run again. The family can also use food, medicine or repair supplies, even if you leave the vehicle where it is.'}},
  'early:173':{look:{'EXAMINE THE TRAP':'The chain and jaws are still under tension. Freeing the animal could bring you within kicking distance. Dismantling the trap is another way to release it.'}},
  'early:174':{after:{'INVESTIGATE THE OWNER':'The note asks travelers to account for what they take. You can leave the cache as you found it or donate supplies.'}},
  'early:175':{after:{'EXAMINE BELONGINGS':'The label is a clue, but it does not settle whose medicine it was. You can decide what to do with the prisoner after asking them.'}},
  'early:176':{look:{'OBSERVE THE ANT TRAIL':'The ants cross the strap of the backpack. An Energy Bar can draw them away. Grabbing the bag means reaching into the colony.'}},
  'early:177':{look:{'LISTEN AT THE HATCH':{text:'Someone below keeps asking for a unit and password. You can answer from here or risk climbing down.',requires:'CALL DOWN PEACEFULLY'},
   'ASK WHO IS BELOW':{text:'The survivor has kept the radio on for orders. They want to know who sent you. Reassuring or threatening them would settle the conversation.',requires:'REASSURE THE SURVIVOR'}}},
  'early:178':{look:{'INSPECT THE RATION SEALS':'The seal has been pressed down again. Loose sawdust sticks to the inside. You can show the evidence to the other travelers or deal with the merchant.'}},
  'early:179':{after:{'INVESTIGATE THE GRAVES':'The shovel is already beside the empty marker. Taking the wager is a separate choice.'}},
  'early:180':{after:{'QUESTION THE TAXIDERMIST':'He will trade for eligible meat or bones. Asking about the ring leaves that trade open.'}}
 };
 const lowlands={
  'east:36':{after:{'WATCH THE BIRDS':'One circles while the other holds the nest. The flash comes from a length of Wire woven into the grass. Reaching for it puts you within diving range.'},
   look:{'VIEW THE NEST WIRE':{item:'Wire',text:'The wire is still woven into the nest. You can see it from here without reaching past the birds.',after:'WATCH THE BIRDS',requires:'SEARCH THE NEST'}}},
  'east:59':{after:{'OBSERVE THE PACK':'An Energy Bar or Preserved Meat can draw the pack away from the den. A bluff uses no food but may start a fight.'}},
  'east:62':seaport['east:62'],
  'east:64':seaport['east:64'],
  'early:14':industrial['early:14'],
  'early:34':{look:{'INSPECT THE IRRIGATION':()=>player.flags.r18GreenhouseRepaired
   ?'The line you mended still waters both surviving beds. The marble-filled barrel is separate from the clean-water supply.'
   :'Water runs out of a split before it reaches the beds. One Wire can bind the split so both beds get water. The clean-water supply is separate from the barrel holding marbles.'}},
  'east:27':west['east:27'],
  'east:4':west['east:4'],
  'east:29':{look:{'ASK ABOUT RING RULES':'REFEREE > Three sanctioned opponents. No gear or healing in the ring. You can withdraw between bouts. Watching an exhibition is free, and a wager is optional.'}},
  'east:42':{look:{'READ THE OLD MATCH BOARD':'The qualifying roster lists Drifter, Ironback and Gravekeeper. All three bouts are unarmed. The old training device is separate from the championship.'}},
  'early:1':west['early:1'],
  'east:31':{look:{'INSPECT THE TAR LINE':'The sealed case lies beyond the cool shoreline. Rope or a suitable pole can reach it without wading. You can also check the shoreline by itself.'}},
  'east:71':industrial['east:71'],
  'east:28':causeway['east:28'],
  'east:19':{after:{'INSPECT THE WAGON':()=>player.flags.r18QuicksandOutcome
   ?(!player.flags.r18QuicksandSatchel?'The satchel is still within reach.':'You and the scavenger can leave the wagon behind.')
   :'The branch reaches from firm ground to the wagon. Rope gives you a secure line and you can recover it afterward. Taking the satchel is a separate choice.'}},
  'east:77':{after:{'EXAMINE THE MEASUREMENTS':'The load figures are estimates for Broken Bridge. The report records a possible repair, with no safe crossing marked.'},
   look:{'READ THE FIELD REPORT':{text:'The surveyors marked the broken span and recorded its load measurements. Their report ends before any repair is approved.',after:'EXAMINE THE MEASUREMENTS'}}},
  'east:52':{look:{'OBSERVE THE FIRE LINE':'A drainage ledge bypasses the heat. The narrow gap crosses the burned shoulder, where fuel still flares. A piece of Cloth could smother a small edge.'}},
  'early:160':{look:{'OBSERVE THE FLOODED SHOULDER':'The alligator rests where the shoulder disappears under water. The raised roadbed gives you a route outside the flooded verge.'},peaceful:'You keep to the raised roadbed and leave the alligator at the waterline.'},
  'early:161':{look:{'OBSERVE THE GRASS':'The reeds move against the current. Test the flooded grass from dry ground before stepping through it.'},peaceful:'You probe ahead from the dry bank and pass where the grass stays still.'},
  'early:162':{look:{'OBSERVE THE CAMP':'The hunters watch the open trail to their fire. Reeds screen the far side of the bank, though they could spot you as you leave.'},peaceful:'The reeds close behind you and hide your route away from the fire.'},
  'early:163':{look:{'OBSERVE THE MUDDY CROSSING':'The turtles are close enough to snap at boots in the mud. The dry edge takes you around the crossing.'},peaceful:'You take the dry edge and leave the turtles in the mud.'},
  'early:164':{look:{'OBSERVE THE SWARM':'The mosquitoes hang above still water. The sheltered bank gives you cover while the worst of the swarm passes.'},peaceful:'You wait under cover, then pass when the cloud thins.'},
  'early:165':{look:{'ASK ABOUT THE PLANK CROSSING':'TOLL KEEPER > Six Bolts for the crossing. Stay on this side of the planks until you decide.'},peaceful:'The toll keeper counts six Bolts and clears the plank crossing.'}
 };
 const east={
  'early:7':{look:{'QUESTION HIM':'CELLAR RESIDENT > The last emergency broadcast told us to seal the doors. I waited for the all-clear. Nothing ever came.',
   'INSPECT THE CELLAR DOOR':'He can hear you through the gap in the door. You can talk to him or pass an Energy Bar through without stepping inside.'}},
  'early:47':{look:{'OBSERVE THE FOOD CART':'The rats stay close to the crate. An Energy Bar can draw them away from the cart. The roof gives you somewhere to wait above them.',
   'VIEW THE CRATED CARROT':{item:'Fresh Carrot',text:'A carrot is visible in the protected crate. Looking leaves it in the food cache.',after:'OBSERVE THE FOOD CART',requires:'SEARCH FOOD CACHE'}}},
  'east:41':scenes['east:41'],
  'east:0':scenes['east:0'],
  'east:10':scenes['east:10'],
  'east:26':scenes['east:26'],
  'early:12':{look:{'ASK ABOUT THE VOICE':{text:'CALEB > Caleb Reed. The chain is on your side. You can see where they looped it through the handle.',after:'INSPECT OFFICE 204',requires:'FORCE OFFICE 204'}},
   after:{'ASK FOR SIGNED CLEARANCE':()=>player.flags.r18HarlanDefeated?'The offices are unguarded. Office 204 still has its own chain.':'Harlan wants you to bring him a form from the locked office. Inspect the door to find out who is inside before deciding how to proceed.'}},
  'early:62':scenes['early:62'],
  'early:63':{look:{'INSPECT THE PORCH':'The porch bench can be reached from outside. The pantry floor has sagged, and several stair treads have pulled loose. Going farther inside means risking the boards.'},
   after:{'PEEK THROUGH KEYHOLE':'You can see the suitcase from the hall. Opening the door is a separate choice.'}},
  'early:37':west['early:37'],
  'early:40':{look:{'OBSERVE THE STONE PILE':'The smallest stones shift on their own. You can move the top layer one stone at a time, but tipping the load would scatter whatever is hiding in it.'}},
  'early:42':{look:{'CHECK THE WELL FOOTING':'The bottom is dry, but the stones on the inside wall are loose. Rope can steady the descent. The loose rope at the rim can be checked without climbing down.'}},
  'early:34':lowlands['early:34'],
  'early:36':west['early:36'],
  'early:35':scenes['early:35'],
  'east:43':west['east:43'],
  'east:39':north['east:39'],
  'east:29':lowlands['east:29'],
  'east:42':lowlands['east:42'],
  'east:65':scenes['east:65'],
  'east:66':west['east:66'],
  'early:53':west['early:53'],
  'early:28':west['early:28'],
  'early:55':north['early:55'],
  'early:58':{talk:scenes['early:58'].talk,
   after:{'READ THE TIMETABLE':'WOMAN > My grandson drew that bus in the tin. He painted it yellow so I could spot it coming around the bend.'}},
  'early:65':{look:{'OBSERVE THE SCHOOLYARD':()=>player.flags.r18FawnFreed
   ?'The fawn is back with its mother. The older deer are keeping the herd between themselves and the road.'
   :'The doe is watching the fawn get caught more tightly each time it pulls. You can help it at the fence without approaching the buck.'}},
  'early:24':scenes['early:24'],
  'early:31':scenes['early:31'],
  'east:16':scenes['east:16'],
  'east:32':scenes['east:32'],
  'east:54':seaport['east:54'],
  'early:166':{look:{'OBSERVE THE CORN ROWS':'The stalkers can move down the rows without crossing the road. Retreat into the open before they close the distance.'},peaceful:'You back into the open. The figures stay among the stalks.'},
  'early:167':{look:{'ASK WHERE THE BOUNDARY IS':'FARMER > Our rows start at the ditch. Tell us where you are headed and keep to the shoulder.'},peaceful:'The farmers lower their weapons and let you pass along the shoulder.'},
  'early:168':{look:{'OBSERVE THE BULL':'It watches movement in the lane. The fence is still standing between the pasture and the shoulder, and you can wait behind it.'},peaceful:'You wait behind the fence until the bull wanders off the road.'}
 };
 const globalRoad={
  'early:4':{look:{'OBSERVE THE ROADBLOCK':'The obstruction blocks the lane. The ditch and hillside offer separate ways around it. You can inspect them from here before attempting a passage.'}},
  'early:6':{look:{'OBSERVE THE STRAY':'The stray is tracking your food, and there is clear ground behind you. You can offer a ration or give it room.'}},
  'early:13':{look:{'OBSERVE THE SHOULDER':'The robbers are spread across the lane. Throwing five Bolts gives them something else to watch. You can still fight or run.'}},
  'early:15':{look:{'OBSERVE THE VAN':'The movement is concentrated around the abandoned food. Luring the roaches uses carried food. Searching the van puts you closer to the nest.'}},
  'early:16':{look:{'OBSERVE THE TUNNEL':'The pack is clustered at ground level. The wreck is high enough to climb, and food can draw the rats away.'}},
  'early:17':{look:{'OBSERVE THE DOGS':'The dogs hesitate at the edge of the road. You can hold your ground, back away, or force a fight.'}},
  'early:18':{talk:{'TALK TO SCRAPPER':'SCRAPPER > One piece of Scrap Metal will hold this bracket. If you help me with it, I can spare a coil of Wire.'},
   look:{'ASK WHAT THEY TRADE':{text:'SCAVENGER > Four Bolts for Wire. Decide whether you want to trade before you come any closer.',requires:'TRADE FOR WIRE'},
    'VIEW THE WIRE COIL':{item:'Wire',text:'The scrapper has set the coil aside as payment for your help. Viewing it leaves the coil with him.',after:'TALK TO SCRAPPER',requires:'HELP WITH COMPONENT'}}},
  'early:19':{look:{'OBSERVE THE LOOKOUT':'The lookout is watching the main lane. There is another line around her position, if you can stay out of sight.'}},
  'early:20':{talk:{'TALK TO HIM':'CRAWLER > I go where the road lets me. If you are looking for Wire, we can talk about a trade.'}},
  'early:21':{after:{'INSPECT BOOTH':'The badge check and the shutdown are separate approaches. You can also go around the booth or leave.'}},
  'early:39':{look:{'OBSERVE THE ROAD MARKINGS':'Blue points west, red points north, and yellow points east. You can study the paint without following any route.'}},
  'early:46':{look:{'OBSERVE THE GARDEN':'There are two different harvests. The chickens gather near the beds. Feeding them can keep them occupied while you pass.'}},
  'early:11':{look:{'ASK ABOUT THE TOLL':'TOLL KEEPER > Six Bolts for passage. You can turn back from here if you do not want to pay.'}},
  'east:33':{look:{'OBSERVE THE REAPERS':'The leader and rider stand together. A duel singles out the leader. The motorcycle and the open road offer different ways to handle the standoff.'}},
  'east:34':{look:{'OBSERVE THE WARDEN':'The Warden watches the open stretch. You can consider the verge before deciding whether to sneak, speak, fight, or back away.'}},
  'east:38':{look:{'OBSERVE THE PRESSURE PIPE':'The barrier gives you cover from the bursts. The fittings and pressure valve are exposed when the pipe fires.'}},
  'east:58':{talk:{'SPEAK TO THE SERGEANT':'The sergeant is waiting for identification. The drone is following a different order. Hearing him out still leaves you room to withdraw.'}},
  'east:61':{after:{'INSPECT THE CRAWLER':'Its underside is the exposed part. Reaching it would put you close to the machine.'}},
  'early:0':{look:{'INSPECT THE WORK TRUCK':'The cab and bed can be searched separately. Tracks lead away from the vehicle and may be followed without opening it.'}},
  'early:54':{after:{'INVESTIGATE SHIPMENT':'The driver and the lockbox are separate. You can choose whether to help before deciding what to do about the cargo.'}},
  'early:10':{after:{'WATCH THE HORIZON':'From the ridge you can study the route without searching the truck.'}},
  'early:64':{talk:{'TALK TO PETE':'PETE > Browse the stall if you need supplies. A repair to the bicycle is a separate favor.',
   'ASK FOR RUMORS':'Pete waits beside his bicycle. You can ask about his wares or leave when you are ready.'}},
  'early:30':{after:{'READ COURT RECORDS':'The record and the wanted poster tell different parts of the story. You can read both before searching the scattered papers.'}},
  'early:50':{look:{'OBSERVE THE HOUND':'The hound favors one paw. Offering food and removing the metal are separate ways of approaching it.'}},
  'early:66':{talk:{'TALK TO MILES':'MILES > If you are willing to carry a delivery, say so. I can also take any letter addressed to me that you have already found.'}},
  'east:18':{talk:{'TALK TO MARTHA':'Martha keeps the mementos close. You can hear her out before deciding whether to invite her to Solace.'}},
  'east:8':{after:{'INSPECT EQUIPMENT':'Inspecting the item leaves your Bolts alone. The offer is a separate choice.'}},
  'east:11':{after:{'WATCH THE CONTEST':'Watching leaves your stake untouched. Competing and placing a wager are separate choices.'}},
  'early:5':{look:{'INSPECT THE MAINTENANCE BOX':'The box, cable and damaged control are separate salvage points. The shoulder can also be checked from outside.'}},
  'early:52':{look:{'EXAMINE THE BACKPACK':'The bag has useful straps. The tracks continue beyond the ditch, and you can choose whether to follow them.'}},
  'early:56':{after:{'INVESTIGATE THE GARAGE':'Picking the lock, working the hinge and smashing the lock are different ways to reach the same chest.'}},
  'early:60':{after:{'INSPECT THE RADIO':'The marker leads to a side path. Check the route after leaving this scene. Pulling the circuit or casing is separate from following that clue.'}},
  'early:25':{look:{'READ THE MAIL LABELS':'Some of the sacks still carry delivery labels. Searching for a letter and sorting the parcels are separate choices.'}},
  'early:8':{after:{'STUDY FRONT':'The back of the billboard carries different markings. You can look there before searching the base.'}},
  'early:9':{talk:{'QUESTION HER':'TRAVELER > I can talk, but I cannot get far like this. If you have a Bandage or a ration, say so.'}},
  'early:61':{look:{'EXAMINE THE HANDCART':{text:'A joint has come apart beside the wheel. Wire or Scrap Metal can mend it. You could also help the runner without fixing the cart.',requires:'FIX CART'}}},
  'early:33':{after:{'ASK ABOUT BRIDGE':'You are still free to tell a joke or leave the toll booth behind.'}},
  'early:26':{look:{'OBSERVE THE WARNING STONES':'The stones show where the shoulder has already shifted. You can probe the ground or reinforce the warning without crossing it.'}},
  'east:3':{look:{'OBSERVE THE RED RAIN':'Shelter is close. The open stretch puts you in the rain longer, especially if you stop to look for salvage.'}},
  'east:24':{look:{'OBSERVE THE BLADE CART':'The cart is still rolling downhill. The barrier offers cover, or you can choose to interfere with the wheel before salvaging anything.'}},
  'east:79':{talk:{'ASK ABOUT THE SATCHEL':'Tommy keeps his hand on the mail. You can ask about Miles or offer a Bandage without taking the satchel.',
   'ASK ABOUT MILES':'Tommy stays beside the wreck. Helping him or heading on is still your choice.'}},
  'early:139':{after:{'INSPECT THE CORVETTE':()=>CorvetteRestoration.eligible()?'Report the location to Murphy when you return to his workshop.':'Murphy’s restoration opens at level 15.'}}
 };
 const replaces={'east:65':['INVESTIGATE THE CARGO','SEARCH THE CAB']};

 function scene(e){
  // The first prompt is assembled before showEncounter sets the encounter stage.
  const g=lanternState();
  if(!g?.pending||currentEncounter()!==e)return null;
  const region=r10Geography(),row=RoadLifecycle.entry(e);
  if(row?.classification==='GLOBAL')return RoadScenarioRegistry.wo6Eligible(e,region)?globalRoad[row.id]||null:null;
  if(row?.classification!=='REGIONAL'||!row.regions.includes(region))return null;
  return ({CENTRAL:scenes,NORTH:north,INDUSTRIAL:industrial,SEAPORT:seaport,CAUSEWAY:causeway,WEST:west,LOWLANDS:lowlands,EAST:east}[region])?.[row.id]||null;
 }
 function extra(data,e){
  return Object.entries(data.look||{}).filter(([,entry])=>
   !entry.after||EncounterInteraction.seen(e.title,entry.after));
 }
 function menu(labels,data,e,id){
  if(labels.length===1&&labels[0]==='LEAVE'&&e.wo7)return labels;
  labels=labels.filter(label=>
   !replaces[id]?.includes(label)&&
   !(id==='east:21'&&player.flags.r18DanielQuest==='done'&&data.talk?.[label])&&
   !(id==='early:43'&&player.flags.r18EnidSculptureLost&&data.talk?.[label])&&
   !(id==='east:16'&&player.flags.r18PickensResolved&&label==='FIGHT MR PICKENS'));
  if(data.actions)labels=labels.flatMap(label=>data.actions?.[label]||[label]);
  const additions=extra(data,e).filter(([label,entry])=>!labels.includes(label)&&(!entry.requires||labels.includes(entry.requires)));
  const exit=labels.findIndex(label=>RoadLifecycle.leaving(label));
  labels.splice(exit<0?labels.length:exit,0,...additions.map(([label])=>label));
  return labels;
 }
 for(const id of new Set([...Object.keys(scenes),...Object.keys(north),...Object.keys(industrial),...Object.keys(seaport),...Object.keys(causeway),...Object.keys(west),...Object.keys(lowlands),...Object.keys(east),...Object.keys(globalRoad)])){
  const e=RoadScenarioRegistry.regionalById.get(id)?.encounter;
  if(!e||e.wo7)continue;
  const prompt=e.prompt;
  e.prompt=function(){
   const base=prompt?.call(this)||this.choices;
   const data=scene(this);
   return data?menu(base.split(/\s{2,}/),data,this,id).join('   '):base;
  };
 }
 const wo7Choices=WO7.choices;
 WO7.choices=function(id){
  const labels=wo7Choices.call(this,id);
  if(!lanternState()?.pending)return labels;
  const e=currentEncounter();
  const data=e?.wo7===id?scene(e):null;
  return data?menu(labels,data,e,RoadLifecycle.entry(e).id):labels;
 };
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
   return data?[...Object.keys(data.talk||{}),...Object.keys(data.look||{})]
    .find(label=>choiceCommand(label)===input)??null:null;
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
   const detail=typeof text==='function'?text():text;
   if(detail)add(detail,'system');
  },
  peaceful(e){return scene(e)?.peaceful;}
 });
})();
