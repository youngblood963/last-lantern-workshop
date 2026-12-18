// Ordinary scenery only. No inventory, navigation, encounter, or puzzle mutation.
import {speak} from "./progress.mjs?v=clue-corrections-1";
const entries = [
  ["factory-gate","Tree roots","h",[5,80,10,9],"","The tangled roots are thick and uneven."],
  ["study", "Desk books", "e", [29.0, 39.0, 14.0, 8.0], "", "The open book lies beside an old-fashioned oil lamp."],
  ["study", "Cabinet door", "h", [6, 57, 14, 16], "", "The little wooden cabinet has handles worn smooth by use."],
  ["street", "Picket fence", "h", [0, 45, 7, 13], "", "The pickets feel rough along their pointed tops."],
  ["street", "Streetlamp", "e", [17.0, 8.0, 5.0, 45.0], "", "Pools of lamplight reflect on the wet road."],
  ["yard", "Tire swing", "e", [13.5, 60, 4, 13], "", "The tire hangs from a thick rope on the old tree."],
  ["yard", "Tire swing", "h", [13.5, 60, 4, 13], "", "The thick rope is rough where it meets the tire."],
  ["living", "Fireplace surround", "h", [60.0, 36.0, 10.0, 25.0], "", "The stone around the fireplace is pleasantly warm."],
  ["bedroom", "Rocking horse", "h", [87, 48, 5, 20], "", "The little horse has curved runners instead of wheels."],
  ["basement", "Shelf jars", "h", [43.0, 28.0, 14.0, 15.0], "", "The glass is filmed with dust."],
  ["basement", "Toy rabbit", "e", [22.0, 58.0, 8.0, 16.0], "", "A little rabbit sits forgotten beside the stairs."],
  ["kitchen", "Refrigerator drawing", "e", [7.0, 18.0, 11.0, 14.0], "", "A little drawing is pinned to the refrigerator door."],
  ["kitchen", "Table chair", "h", [42.0, 64.0, 11.0, 25.0], "", "The back of the chair is worn smooth where hands have held it."],
  ["backyard", "Rope swing", "e", [69.0, 40.0, 5.0, 18.0], "", "The rope swing hangs from the broad old tree."],
  ["backyard", "Rope swing", "h", [69.0, 54.0, 6.0, 4.0], "", "The wooden seat is damp with night air."],
  ["porch", "Rocking chair", "h", [79, 55, 10, 22], "", "The old armrest is worn smooth. Hopefully nobody is sitting in it."],
  ["porch", "Hanging fern", "e", [15, 32, 13, 12], "", "Fronds spill over the edge of the hanging basket."],
  ["cemetery-entrance", "Stone pillar", "h", [20.0, 42.0, 7.0, 30.0], "", "The pillar is chipped at the edges, but still stands firm."],
  ["graveyard", "Seated stone angel", "e", [84.0, 49.0, 13.0, 38.0], "", "The angel bows her head over the weathered graves."],
  ["cottage-front", "Porch rocking chair", "h", [27.0, 52.0, 12.0, 19.0], "", "The rocker has seen rather more nights than you have."],
  ["burial-grounds", "Weathered stone", "e", [5,18,16,42], "", "Moss obscures the old inscription."],
  ["burial-grounds", "Weathered stone", "h", [5,18,16,42], "", "The carved stone is cold and weathered."],
  ["gravedigger-shed", "Small window", "e", [44,34,12,20], "", "Dust clouds the little window."],
  ["gravedigger-shed", "Small window", "h", [44,34,12,20], "", "The window is firmly shut."],
  ["gravedigger-shed-interior", "Workbench", "e", [23,37,25,44], "", "Ropes and ordinary tools are scattered across the workbench."],
  ["gravedigger-shed-interior", "Workbench", "h", [23,37,25,44], "", "The ordinary tools can stay here."],
  ["cottage-rear", "Woodpile", "e", [17.0, 61.0, 15.0, 22.0], "", "Split logs are stacked neatly beneath the sloping roof."],
  ["cottage-rear", "Woodpile", "h", [17.0, 61.0, 15.0, 22.0], "", "The bark is rough and dry."],
  ["cottage-interior", "Fireplace hearth", "h", [84, 44, 7, 17], "", "The stone near the fire feels warm."],
  ["cottage-interior", "Coffin-shaped cupboard", "e", [46.0, 24.0, 9.0, 32.0], "", "The tall wooden cupboard has a rather unusual outline."],
  ["mausoleum", "Stone angels", "e", [42.0, 19.0, 8.0, 24.0], "", "Stone angels stand in niches above the old sarcophagus."],
  ["mausoleum", "Stone bench", "h", [19.0, 58.0, 12.0, 5.0], "", "The bench is cold and solid."],
  ["meadow", "Pathside rock", "h", [4.0, 69.0, 16.0, 19.0], "", "The stone is covered in patches of moss."],
  ["meadow", "Cleared arch", "e", [73.0, 32.0, 11.0, 12.0], "cemetery.hedge", "Moonlight reaches through the opening in the hedge."],
  ["casket", "Casket edge", "h", [83.0, 72.0, 14.0, 15.0], "", "The old wood is splintered and rough."],
  ["casket", "Casket lining", "e", [9, 27, 15, 18], "", "The lining is faded and frayed along the seams."],
  ["cathedral-exterior", "Stone bench", "h", [17.0, 70.0, 10.0, 10.0], "", "The bench is carved from stone, not exactly a comfortable seat."],
  ["cathedral-exterior", "Cathedral rose window", "e", [34.0, 14.0, 9.0, 23.0], "", "The round window rises above the pointed arch."],
  ["cathedral-interior", "Stone angel", "e", [3.0, 29.0, 12.0, 28.0], "", "Weathered wings curl above the stone pedestal."],
  ["cathedral-interior", "Wooden pew", "h", [24, 66, 9, 11], "", "The polished wood feels cold beneath your hand."],
  ["sacristy", "Book stack", "h", [62, 80, 12, 12], "", "The covers feel brittle with age."],
  ["cathedral-rooftop", "Stone balustrade", "h", [48.0, 65.0, 15.0, 7.0], "", "The carved railing is solid, with delicate openings between its pillars."],
  ["moonlit-dock", "Mooring post", "h", [94.0, 69.0, 5.0, 21.0], "", "The damp rope is coarse beneath your fingers."],
  ["moonlit-dock", "Rowboat", "e", [70.0, 68.0, 15.0, 16.0], "", "The little boat rests against the wooden dock."],
  ["aerial-lake", "Lake panorama", "e", [78.0, 40.0, 18.0, 15.0], "", "Moonlight makes a silver path across the lake."],
  ["aerial-lake", "Air above the lake", "h", [76.0, 6.0, 18.0, 20.0], "", "There is nothing solid within reach up here."],
  ["under-bridge", "Wagon wheel", "h", [87.0, 64.0, 12.0, 26.0], "", "The old wheel is too awkward to lift."],
  ["under-bridge", "Barrels and crates", "e", [12.0, 55.0, 18.0, 24.0], "", "The wooden crates are stacked beneath the stone arch."],
  ["cornfield-road", "Corn stalks", "e", [8.0, 26.0, 13.0, 37.0], "", "The corn grows almost as tall as the fence posts."],
  ["cornfield-road", "Fence post", "h", [76.0, 43.0, 5.0, 29.0], "", "The old post is splintered and damp."],
  ["farm-road", "Fence", "h", [91.0, 67.0, 8.0, 14.0], "", "The fence rail is weathered almost to silver."],
  ["farm-road", "Windmill", "e", [92.0, 4.0, 6.0, 17.0], "", "The windmill stands above the barn and silo."],
  ["farm-porch", "Porch rail", "h", [67.0, 57.0, 11.0, 12.0], "", "The wooden rail is rough where the paint has worn away."],
  ["farm-porch", "Porch lantern", "e", [42.0, 37.0, 6.0, 12.0], "", "A small lamp illuminates the front steps."],
  ["farm-barn", "Wagon wheel", "h", [84.0, 53.0, 14.0, 31.0], "", "The old wheel is much too cumbersome to lift."],
  ["farm-barn", "Hay bales", "e", [0.0, 61.0, 15.0, 12.0], "", "The bales are stacked beneath the rafters."],
  ["farm-backyard", "Barrel near steps", "h", [55.0, 53.0, 9.0, 20.0], "", "The old barrel is too heavy to shift."],
  ["farm-backyard", "Open cellar doors", "e", [18, 62, 10, 10], "farm.cellarUnlocked", "The wooden doors now lie open beside the steps."],
  ["farm-interior", "Rocking chair", "h", [16, 68, 5, 25], "", "The curved arms of the chair are worn smooth."],
  ["farm-interior", "Wall picture", "e", [81.0, 15.0, 11.0, 14.0], "", "A framed picture hangs above the patterned wallpaper."],
  ["farm-woods", "Fallen branch", "h", [5.0, 75.0, 13.0, 12.0], "", "A fallen piece of wood lies tangled among the roots."],
  ["farm-woods", "Woodland puddles", "e", [53.0, 77.0, 12.0, 10.0], "", "Small puddles glimmer along the winding path."],
  ["farm-tower", "Tower masonry", "h", [23, 69, 7, 12], "", "The huge stone blocks are rough and cold."],
  ["farm-tower", "High window", "e", [48, 5, 4, 13], "", "A narrow arched window catches the moonlight."],
  ["farm-study", "Bedside chest", "h", [22.0, 72.0, 16.0, 19.0], "!farm.stew", "The chest at the foot of the bed is too heavy to move."],
  ["factory-woods", "Tree trunk", "h", [3.0, 20.0, 12.0, 40.0], "", "The ridged bark feels damp."],
  ["factory-woods", "Ferns", "e", [1.0, 70.0, 14.0, 19.0], "", "Ferns crowd the sides of the moonlit track."],
  ["factory-gate", "Fence post after crossing", "h", [69, 45, 4, 34], "workshop.crossing", "The rusted post is still firmly set in the ground."],
  ["factory-front", "Wooden crate", "h", [7.0, 77.0, 10.0, 12.0], "", "The old crate is too heavy to shift."],
  ["factory-front", "Round window", "e", [52.0, 5.0, 8.0, 10.0], "", "A round window sits high above the factory entrance."],
  ["factory-rear", "Brick wall", "h", [37.0, 29.0, 12.0, 23.0], "", "The old bricks are gritty beneath your fingers."],
  ["factory-rear", "Ivy-covered wall", "e", [87.0, 16.0, 10.0, 25.0], "", "Ivy curls around the factory windows."],
  ["factory-interior", "Iron staircase rail", "h", [7.0, 23.0, 11.0, 29.0], "", "The iron rail is worn smooth along the staircase."],
  ["factory-basement", "Pipework", "h", [40.0, 6.0, 12.0, 10.0], "", "The pipe has thick metal joints at each bend."],
  ["factory-parking", "Old car", "h", [85.0, 55.0, 12.0, 15.0], "", "The metal body is cold and rusted."],
  ["factory-parking", "Carnival lights", "e", [55.0, 30.0, 20.0, 15.0], "", "The distant rides shine beyond the empty parking lot."],
  ["carnival-midway", "Carousel canopy", "e", [76.0, 10.0, 20.0, 22.0], "", "Little lights trace the scalloped canopy of the carousel."],
  ["carnival-midway", "Bench", "h", [88.0, 70.0, 9.0, 19.0], "", "The weathered wooden bench is damp."],
  ["ferris-wheel", "Ticket booth window", "h", [9.0, 54.0, 12.0, 14.0], "", "The little window is shut."],
  ["ferris-wheel", "Wheel gondolas", "e", [31.0, 7.0, 10.0, 21.0], "", "The empty gondolas hang high above the midway."],
  ["carousel-rear", "Generator housing", "h", [77.0, 44.0, 10.0, 19.0], "", "The generator casing is sturdy and ribbed."],
  ["carousel-rear", "Generator", "e", [77.0, 44.0, 10.0, 19.0], "", "Thick cables lead away from the old generator."],
  ["marionette-stage", "Stage curtain", "h", [11.0, 22.0, 9.0, 34.0], "", "The heavy folds of fabric brush against your hand."],
  ["marionette-stage", "Star decorations", "e", [26.0, 32.0, 18.0, 19.0], "", "Stars and a crescent moon hang above the little stage."],
  ["funhouse", "Distorting mirror", "h", [4.0, 27.0, 16.0, 32.0], "", "Your reflection looks considerably taller than you remember."],
  ["funhouse", "Painted spiral", "e", [68.0, 38.0, 12.0, 18.0], "", "A bold spiral curls across the wall."],
  ["six-bridge", "Bridge balustrade", "e", [5, 73, 13, 14], "", "The carved stone arches overlook a deep valley."],
  ["six-bridge", "Stone balustrade", "h", [5, 73, 13, 14], "", "The carved railing feels reassuringly solid above the valley."],
  ["six-entrance", "Castle façade", "e", [44.0, 5.0, 22.0, 24.0], "", "Tall pointed towers rise above the entrance."],
  ["six-entrance", "Stone pillar beside the arch", "h", [43.0, 51.0, 5.0, 25.0], "", "The entrance pillar has deep grooves in its carved surface."],
  ["six-side", "Ivy", "e", [30.0, 30.0, 9.0, 20.0], "", "Ivy winds around the narrow windows."],
  ["six-side", "Wall lantern", "h", [71, 29, 3, 17], "", "The lantern hangs from a sturdy iron bracket."],
  ["six-kitchen", "Hanging cookware", "e", [73.0, 12.0, 12.0, 9.0], "", "Polished pots hang in rows above the worktop."],
  ["six-kitchen", "Wooden countertop", "h", [53, 51, 8, 7], "", "The worn wood feels smooth beneath your fingers."],
  ["six-tapestry", "Wall hangings", "e", [23.0, 16.0, 10.0, 28.0], "", "Long woven tapestries decorate the stone walls."],
  ["six-tapestry", "Side table", "h", [19.0, 54.0, 9.0, 15.0], "", "The table is solid and heavy."],
  ["six-den", "Fireplace", "e", [24.0, 42.0, 14.0, 23.0], "", "The fireplace seems unusually inviting for a castle like this."],
  ["six-den", "Armchair", "h", [46, 50, 11, 20], "", "The upholstery is soft and well worn."],
  ["six-grand-hall", "Chandelier", "e", [41.0, 6.0, 18.0, 20.0], "", "The great chandelier hangs beneath the ribbed vaults."],
  ["six-grand-hall", "Stone bench", "h", [14.0, 67.0, 13.0, 8.0], "", "The stone bench has no cushion. Rather unforgiving."],
  ["six-boiler", "Coal bin", "h", [4.0, 49.0, 10.0, 17.0], "", "The coal bin is full of rough black lumps."],
  ["six-boiler", "Pipes", "e", [30.0, 12.0, 14.0, 15.0], "", "A network of pipes winds around the massive boiler."],
  ["six-storage", "Shelves", "e", [35.0, 12.0, 34.0, 26.0], "", "Dusty baskets and old jars crowd the wooden shelves."],
  ["six-storage", "Wooden crate", "h", [48.0, 67.0, 15.0, 17.0], "", "The crate is too heavy to drag across the floor."],
  ["six-upper", "Central window", "e", [35.0, 19.0, 20.0, 25.0], "", "Moonlight spills through the tall window onto the boarded floor."],
  ["six-upper", "Wall column", "h", [82.0, 17.0, 3.0, 45.0], "", "The carved stone is cool and smooth."],
  ["six-caretaker", "Framed painting", "e", [11, 18, 10, 16], "", "A framed landscape hangs beside the bed."],
  ["six-caretaker", "Bedside table", "h", [5, 59, 8, 13], "", "The polished wood is smooth; better not make any noise."],
  ["six-housekeeper", "Patchwork quilt", "e", [16, 55, 15, 14], "", "A patchwork quilt covers the neatly made bed."],
  ["six-housekeeper", "Dressing table", "h", [62.0, 51.0, 10.0, 17.0], "", "The edge of the dressing table feels smooth beneath your fingers."],
  ["six-bathroom", "Bathtub", "e", [10.0, 54.0, 19.0, 15.0], "", "The white claw-foot bath sits beneath the arched window."],
  ["six-bathroom", "Washbasin", "h", [57, 50, 8, 15], "", "The smooth porcelain feels cool."],
  ["six-study", "Bookshelf", "e", [20.0, 26.0, 9.0, 29.0], "", "Leather-bound books fill the tall shelves."],
  ["six-study", "Desk", "h", [37.0, 53.0, 12.0, 9.0], "", "The wooden desktop feels smooth and worn."],
  ["six-observatory", "Globe", "h", [3.0, 54.0, 8.0, 17.0], "", "The round globe rests on its stand; it feels solid."],
  ["six-observatory", "Domed ceiling", "e", [32.0, 2.0, 30.0, 14.0], "", "The glass dome opens a broad view of the night sky."],
  ["six-garden", "Fountain", "e", [72.0, 39.0, 9.0, 12.0], "", "A stone fountain stands among the carefully arranged flowerbeds."],
  ["six-garden", "Stone planter", "h", [92, 58, 7, 18], "", "The carved rim is cool under your fingers."],
  ["six-tower", "Stone arch", "e", [32.0, 3.0, 19.0, 18.0], "", "The curved vault rises above the staircase."],
  ["six-tower", "Stair rail", "h", [42, 52, 15, 10], "", "The old railing feels rough beneath your hand."],
  ["six-rooftop", "Restored crossing (wood, web or adhesion)", "e", [36.0, 69.0, 22.0, 10.0], "crossNotStone", "The repaired path now spans the gap."],
  ["six-rooftop", "Restored crossing (stone)", "e", [36.0, 69.0, 22.0, 10.0], "crossStone", "The stone floor now stretches uninterrupted across the roof."],
  ["six-rooftop", "Battlement rail", "h", [8, 56, 12, 6], "", "The battlement is solid stone, even this high above the grounds."],
  ["living", "Fireplace surround", "e", [60, 36, 10, 25], "", "The carved mantel frames the glowing hearth."],
  ["bedroom", "Rocking horse", "e", [87, 48, 5, 20], "", "A little wooden horse waits beside the bedroom door."],
  ["cemetery-entrance", "Stone pillar", "e", [20, 42, 7, 30], "", "The gate pillars are capped with elaborate stonework."],
  ["graveyard", "Seated stone angel", "h", [84, 49, 13, 38], "", "The carved folds of her robe are weathered and uneven."],
  ["cottage-front", "Porch rocking chair", "e", [27, 52, 12, 19], "", "A solitary rocker sits beside the cottage window."],
  ["meadow", "Pathside rock", "e", [4, 69, 16, 19], "", "Moss grows in the crevices of the roadside stone."],
  ["sacristy", "Book stack", "e", [62, 80, 12, 12], "", "Several thick books are stacked beneath the table."],
  ["cathedral-rooftop", "Stone balustrade", "e", [48, 65, 15, 7], "", "The carved railing borders the rain-darkened roof."],
  ["farm-backyard", "Barrel near steps", "e", [55, 53, 9, 20], "", "A barrel stands tucked beside the porch steps."],
  ["farm-basement", "Shelf jars", "e", [34, 36, 10, 29], "", "Rows of jars fill the shelves against the wall."],
  ["farm-basement", "Shelf jars", "h", [34, 36, 10, 29], "", "The thick glass jars have mismatched lids."],
  ["farm-study", "Arched window", "e", [49, 15, 6, 24], "!farm.stew", "A narrow arched window looks out into the night."],
  ["farm-study", "Stone wall", "h", [91, 25, 8, 15], "!farm.stew", "The tower stones have deeply recessed mortar joints."],
  ["factory-gate", "Brick facade", "e", [59, 8, 12, 19], "", "The factory rises beyond the chain-link fence."],
  ["factory-interior", "Iron staircase rail", "e", [7, 23, 11, 29], "", "The staircase is made of a mesh of iron bars."],
  ["factory-basement", "Pipework", "e", [40, 6, 12, 10], "", "Heavy pipes run beneath the ceiling."],
  ["six-rooftop", "Battlement rail", "e", [8, 56, 12, 6], "", "The carved parapet frames the distant valley."],
  ["farm-study", "Cauldron", "e", [38, 48, 9, 15], "farm.stew", "A steaming cauldron stands above its own little fire."],
  ["farm-study", "Armchair", "h", [87, 55, 10, 20], "farm.stew", "The deep upholstery looks remarkably comfortable."],
];
const overrides = [
  ["living", "couch", "h", "!battery", "The gap underneath is too narrow for your hand."],
  ["living", "couch", "e", "+battery", "A little dust is all that remains beneath the couch."],
  ["bedroom", "bed", "e", "bedSeen", "The patchwork quilt hangs low over the edge of the bed."],
  ["kitchen", "jar", "h", "+cookie", "The jar is empty now."],
  ["cemetery-entrance", "gate", "h", "!cemetery.gate", "The iron gate will not budge."],
  ["graveyard", "grave", "h", "!cemetery.excavated", "The soil is soft and damp."],
  ["cottage-front", "cottage-door", "h", "!cemetery.door", "The latch will not lift."],
  ["meadow", "hedge", "h", "!cemetery.hedge", "The tangled branches resist a gentle push."],
  ["sacristy", "furnishings", "e", "+sacristy-coin", "A lace cloth hangs from the edge of the table."],
  ["sacristy", "robes", "e", "+bus-ticket", "The embroidered hems hang in careful folds."],
  ["sacristy", "web", "h", "+spider", "The fine strands cling lightly to your fingertips."],
  ["cathedral-rooftop", "pole", "e", "+fishing-line", "We’ve already taken a length of fishing line."],
  ["moonlit-dock", "dock-steps", "h", "!cathedral.chestMemory", "The wet stone is slippery."],
  ["farm-basement", "bonnet", "e", "bonnetReach", "The little cloth hat is within reach now."],
  ["farm-basement", "farm-window", "h", "farm.windowOpen", "The window is open now."],
  ["farm-basement", "cabinet", "h", "farm.cabinet", "The metal frame is cold and rough."],
  ["factory-gate", "fence", "h", "!workshop.crossing", "The wire is firmly fixed to the fence posts."],
  ["factory-interior", "cog", "h", "cogHigh", "It is well out of reach up there."],
  ["factory-basement", "cabinet", "e", "workshop.cabinet", "The cabinet stands open."],
  ["factory-basement", "cabinet", "h", "emptyCabinet", "The shelves are empty now."],
  ["study", "chest-key", "e", "lesson3", "A small, ornate key rests beside the open book."],
  ["study", "broken-bell", "e", "lesson6Bell", "The brass bell is missing its clapper."],
  ["study", "clapper", "e", "lesson6Clapper", "A little brass clapper lies beside the bell."],
  ["study", "study-opening", "e", "lesson10", "A tiny metal key is visible beyond the opening."],
  ["study", "study-opening", "h", "lesson10", "The opening is too narrow for your fingers."],
  ["cemetery-entrance", "toy", "e", "!toy", "A little bat-shaped toy looks battered from years of play."],
  ["cemetery-entrance", "toe", "e", "!toe", "A tiny weathered bone lies on the ground."],
  ["cottage-rear", "rib", "e", "!rib", "The curved bone looks old and brittle."],
  ["cottage-rear", "crowbar", "e", "!crowbar", "A heavy iron bar with a hooked end."],
  ["cottage-interior", "tonic", "e", "!tonic", "An empty glass bottle with a narrow neck."],
  ["mausoleum", "cottage-key", "e", "keyVisible", "A small iron key catches the light beneath the bench."],
  ["mausoleum", "nightshade", "e", "!nightshade", "A little sprig of dark-leaved greenery."],
  ["meadow", "jaw", "e", "!jaw", "The weathered jawbone still has several teeth."],
  ["casket", "ointment", "e", "ointmentVisible", "A small, battered tin lies beside the old lining."],
  ["sacristy", "furnishings", "h", "+sacristy-coin", "The tablecloth is soft and frayed."],
  ["cathedral-rooftop", "pole", "h", "+fishing-line", "There is no more line to collect."],
  ["moonlit-dock", "dock-steps", "h", "+sacristy-key", "There is nothing else between the stones."],
  ["aerial-lake", "crow-feather", "e", "!crow-feather", "A loose feather drifts gently through the air."],
  ["cornfield-road", "dog-bone", "e", "!dog-bone", "A small bone lies beside the muddy road."],
  ["farm-backyard", "stick", "e", "!stick", "A short, weathered stick lies on the ground."],
  ["farm-interior", "shawl", "e", "!shawl", "A knitted shawl is draped over the rocking chair."],
  ["farm-barn", "wheelbarrow", "e", "!wheelbarrow", "A sturdy old wheelbarrow with a single wheel."],
  ["farm-woods", "nest-mirror", "e", "mirrorVisible", "A small framed mirror rests in the nest."],
  ["farm-woods", "nest-mirror", "h", "mirrorVisible", "It is too high to reach from here."],
  ["six-den", "six-deflated-ball", "e", "!six-deflated-ball", "The little rubber ball has collapsed, and a small puncture marks its surface."],
  ["six-den", "six-bedroom-key", "e", "!six-bedroom-key", "A small, worn metal key lies within reach."],
  ["six-kitchen", "six-grapes", "e", "!six-grapes", "A little bunch of fresh grapes rests on the counter."],
  ["six-kitchen", "six-dog-biscuit", "e", "biscuitVisible", "A small, dry dog biscuit is set aside on the counter."],
  ["six-boiler", "six-rubber-patch", "e", "!six-rubber-patch", "A small, flexible patch of rubber."],
  ["six-bathroom", "six-empty-glass", "e", "!six-empty-glass", "A clean, empty drinking glass catches the light."],
  ["six-storage", "six-rusted-key", "e", "rustKeyVisible", "Rust has eaten into the teeth of the old key."],
  ["farm-study", "environment", "e", "farm.stew", "Something warm and savory is bubbling in the pot."],
  ["farm-basement", "farm-window", "e", "farm.windowOpen", "The little basement window stands open."],
  ["factory-basement", "cabinet", "h", "openNotEmpty", "The cabinet stands open."],
];

const acquired=(s,id)=>s.acquired.includes(id);
function condition(s,key) {
  const t=s.story??{}, c=t.cemetery??{}, f=t.farm??{}, w=t.workshop??{}, q=t.castle??{};
  if(!key)return true;
  switch(key){
    case 'bedSeen':return !!t.bedSeen&&!s.found.includes('monster-under-the-bed');
    case 'bonnetReach':return !f.bonnetTaken&&(f.windowOpen||f.cabinet);
    case 'cogHigh':return w.brotherLeft&&!w.cogDropped&&!acquired(s,'wooden-cogwheel');
    case 'openNotEmpty':return w.cabinet&&!acquired(s,'glue');
    case 'emptyCabinet':return w.cabinet&&acquired(s,'glue');
    case 'keyVisible':return c.keyLit&&!c.door&&!acquired(s,'cottage-key');
    case 'ointmentVisible':return c.excavated&&!acquired(s,'ointment');
    case 'mirrorVisible':return f.womanGone&&!acquired(s,'mirror');
    case 'biscuitVisible':return !s.inventory.includes('six-dog-biscuit');
    case 'rustKeyVisible':return !acquired(s,'six-rusted-key')&&!acquired(s,'six-garden-key');
    case 'lesson3':return s.tutorial===3&&!acquired(s,'chest-key');
    case 'lesson6Bell':return s.tutorial===6&&!acquired(s,'broken-bell');
    case 'lesson6Clapper':return s.tutorial===6&&!acquired(s,'clapper');
    case 'lesson10':return s.tutorial===10&&!acquired(s,'study-key');
    case 'crossStone':return q.crossing==='medusa';
    case 'crossNotStone':return !!q.crossing&&q.crossing!=='medusa';
  }
  if(key.startsWith('+'))return acquired(s,key.slice(1));
  const negate=key.startsWith('!');
  const path=(negate?key.slice(1):key).split('.');
  const value=path.length===2?t[path[0]]?.[path[1]]:acquired(s,path[0]);
  return negate?!value:!!value;
}
const valid=(s,mode,selection)=>!s.finished&&!s.dialogue&&!selection&&['eye','hand'].includes(mode)&&!s.story?.castle?.homecoming;
const short=mode=>mode==='eye'?'e':'h';
const idFor=(room,name,bounds)=>'env-'+room+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+bounds.slice(0,2).join('-');
export function sceneryTargets(s,mode,selection){
  if(!valid(s,mode,selection)||s.tutorial&&s.tutorial<=2||s.room==='street'&&!s.intro)return [];
  return entries.filter(([room,,m,,guard])=>room===s.room&&m===short(mode)&&condition(s,guard))
    .map(([room,name,,bounds,,line])=>({id:idFor(room,name,bounds),name,bounds,line}));
}
function entryFor(s,id,mode,selection){
  return sceneryTargets(s,mode,selection).find(x=>x.id===id);
}
function overrideFor(s,id,mode,selection){
  if(!valid(s,mode,selection))return null;
  return overrides.find(([room,t,m,guard])=>room===s.room&&t===id&&m===short(mode)&&condition(s,guard));
}
export function sceneryAction(s,id,mode,selection){
  const entry=entryFor(s,id,mode,selection);
  if(entry)return {kind:mode==='eye'?'examine':'hand',label:(mode==='eye'?'Examine ':'Inspect ')+entry.name};
  const rule=overrideFor(s,id,mode,selection);
  if(rule)return {kind:mode==='eye'?'examine':'hand',label:id==='environment'?'Examine Tower Study':(mode==='eye'?'Examine ':'Inspect ')+id.replaceAll('-',' ')};
  return null;
}
// Existing generic voiced item observations remain available as part of the same exchange.
const preserveFarmVoice=new Set(['dog-bone','stick','shawl','wheelbarrow']);
export function sceneryInspect(s,id,mode,selection){
  const entry=entryFor(s,id,mode,selection);
  const rule=overrideFor(s,id,mode,selection);
  if(!entry&&!rule)return false;
  const line=entry?.line??rule[4];
  speak(s,[['You',line]]);
  if(rule&&mode==='eye'&&preserveFarmVoice.has(id)){
    const names={'dog-bone':'dog bone',stick:'stick',shawl:'shawl',wheelbarrow:'wheelbarrow'};
    s.dialogue.lines.push(['Lottie','I take a closer look at the '+names[id]+'.']);
  }
  return true;
}
export const sceneryInventory=()=>({variants:entries.length+overrides.length,targets:new Set(entries.map(([r,n,,b])=>idFor(r,n,b))).size});
