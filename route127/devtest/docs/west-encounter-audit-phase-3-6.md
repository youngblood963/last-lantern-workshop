# Route 127 — West roadside encounter audit

Phase 3.6 audits the 39 existing encounters classified as West regional roadside encounters. Global encounters, fixed sites, settlements, and other regional pools were excluded. Shared scenarios use the West presentation only while the player is on a West road.

## Before and after

- **The Missing Stairs.** Knocking previously ended the encounter. It now reveals the spring mechanism, keeps both searches available, and opens an optional preview of the canvas bag.
- **The Locked Freezer.** Talking previously resolved the rescue immediately. Players can now talk to Lisa, then choose to help her leave, fight, or back away. Helping still grants the original reward and enables her future wanderer encounter once.
- **Stones Under the Oak.** Paying respects now reveals the option to read the memorial note, with departure still voluntary.
- **The Welded Bus and The Rust Parade.** Playing along or asking questions stays within the encounter. Existing aid, trade, departure and applicable combat choices remain governed by their original handlers.
- All artwork already existed. Four inspection previews reuse inventory sprites. No new rewards were added and no encounter options were removed.

## Verification

- Baseline and revised gameplay matrices ran 1,372 and 1,686 actions, respectively, across 39 scenarios. The revised run exercised 357 menu branches and 1,366 combat commands, producing 118 victories and five defeats. It found zero unexpected informational exits, down from seven distinct actions.
- The fixture covers supplied daytime, supplied nighttime, empty inventory and returning characters. It triggered encounters from the road and exercised departures, native rewards, combat, and conditional choices. There were no menu-limit cutoffs.
- The headless fixture reported an unavailable generic Back action during Dead Man’s Draw. The browser check used the actual modal controls to complete the wager and verified the payout. See verification scope below.
- Desktop and mobile browser checks exercised map and quest journal continuity, the Direct R2 canvas bag preview, a mid-encounter save and reload, voluntary departure, and the original one-time Freezer reward. Northern, Industrial, and Seaport scope checks passed.
- Rollback reference is `21999f2378ceab5bb6dd35fb1826f1303849534e`, the pre-West main commit. Revert the West release and publish through the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions reviewed | Guidance and continuity | Artwork | Actions tested |
| --- | --- | --- | --- | --- |
| The Cinder Wolves (`east:23`) | scare with fire or noise, distract with food, fight the pack, observe the pack, back away | Compare noise and food distraction before committing to the wolves. | Existing scene and sprites | 25 |
| The Missing Stairs (`early:37`) | knock on the door, search the landing, search the foundation, back away, view the canvas bag | Keep knocking in the encounter, preserve its discovery XP, and reveal a canvas bag preview while both salvage routes remain available. | Cloth canvas bag preview | 40 |
| The Locked Freezer (`early:32`) | inspect restaurant, open freezer, back away, talk to prisoner, help lisa leave, fight prisoner | Separate talking from helping Lisa leave. Preserve the ambush, the fight option, and the one-time rescue reward and recruitment flag. | Existing scene and sprites | 27 |
| The Garden Gnomes (`early:36`) | inspect the gnomes, look for snares, provoke the collector, back away | Explain which lines are attached to the bells before choosing whether to avoid the snare or provoke the collector. | Existing scene and sprites | 20 |
| The Silent Picnic (`early:41`) | play queen e6, play queen g7, play king e6, search hollow piece, read the chess position, back away, open secret compartment, play queen e3, play queen g2, play king e3, play queen d6, play queen b7, play king d6 | Read the current chess position before committing a move or taking either discovery. | Existing scene and sprites | 195 |
| The Last Orchard (`east:43`) | take one apple, reinforce the fence, harvest all apples, offer food to scavengers, persuade scavengers, confront scavengers, read the orchard sign, back away | Read the orchard's one-apple rule and identify materials that can repair the fence. | Existing scene and sprites | 40 |
| The Wax Museum (`east:17`) | inspect the display, question the curator, steal the soldier armor, fight the curator, back away | Explain why taking the soldier's armor would provoke the curator. | Existing scene and sprites | 25 |
| The Sunken Chapel (`east:27`) | repair the pump, dive with rope, dive without rope, inspect the pump platform, leave chapel, back, begin exploration | Inspect the surface pump without entering the underwater maze. Keep pump repair, diving, and departure separate. | Existing Sunken Chapel and maze artwork | 85 |
| The Oil Derrick (`east:35`) | question harlan, question sarah, examine the notebook, rescue owen, expose deke, accept 125 bolt bribe, fight deke, back away | Use Harlan's account and the notebook to identify evidence and distinguish exposing Deke from directly rescuing Owen. | Existing scene and sprites | 140 |
| The Ash Procession (`east:4`) | follow the procession, help carry the coffin, observe from the road, back away | Observe where the procession is headed before following, carrying the coffin or leaving. | Existing scene and sprites | 20 |
| The Last Special — Roadhouse Hash (`east:66`) | read the chalk wall, pry open the pantry, move on, view the roadhouse hash, back | Read the recipe and preview Roadhouse Hash before deciding whether to pry open the pantry. | Roadhouse Hash preview | 40 |
| Washout Salvage (`early:1`) | open toolbox, strip cable, help scavenger, steal generator part, ask about the generator, move on, back | Ask what the scavenger offers for moving the generator while leaving the other salvage options available. | Existing scene and sprites | 65 |
| Stones Under The Oak (`early:53`) | respect the memorial, leave one bolt, take offerings, move on, read the memorial note, back | Respecting the memorial keeps the visit open and exposes a family note without collecting the offerings. | Existing scene and sprites | 40 |
| The Honey Jar (`early:28`) | harvest honey, inspect beekeeper gear, back away, view the honey jar | Preview the Wild Honey after checking the beekeeper gear. Harvesting still carries the original risk. | Wild Honey preview | 35 |
| The Grinder Crew (`east:20`) | buy scrap for 6 bolts, sell scrap for 3 bolts, help the crew, sabotage the crusher, ask rivet about the crusher, back away, recycle old gear, return to crew, back | Ask Rivet what Scrap Metal costs and how to approach the jammed crusher before trading or helping. | Existing scene and sprites | 80 |
| Cold Road Camp (`early:55`) | share a meal, barter for potato, help gather wood, rob traveler, talk to the camp traveler, back away, search the campsite, read the carved names | Ask the camp traveler about potatoes and identify where to check for dry firewood. | Existing scene and sprites | 24 |
| The Hanging Shoes (`early:24`) | read the notes, inspect the boots, search the roadside, back away | Interpret the checkpoint warning on the boots without disturbing the memorial. | Existing scene and sprites | 20 |
| The Carousel Horse (`early:31`) | ride the horse, inspect music box, search hollow body, back away | Locate the seam under the saddle and distinguish searching the horse from climbing onto it. | Existing scene and sprites | 20 |
| The Chain Bridge (`east:15`) | reinforce with rope, cross the bridge, search the gorge shack, inspect the chain bridge, back away | Inspect the handline before crossing, installing Rope, or checking the shack. Guidance reflects prior reinforcement. | Existing scene and sprites | 25 |
| The Welded Bus (`east:16`) | play along with the route, ask about the sirens, fight mr pickens, back away | Keep playing along and asking about the sirens available within the visit and preserve the settled route state. | Existing scene and sprites | 40 |
| The Rust Parade (`east:32`) | join the parade, repair the float, ask about the victory, scavenge around the parade, back away | Join the parade and ask about the victory without departing. The bracket repair remains a separate choice. | Existing scene and sprites | 45 |
| The Dust Horses (`east:40`) | clear the snagged fence, cut the guardrail, redirect the herd, search the saddlebag, observe the herd, back away, calm the horse, leave the horse, back | Observe how the horses bunch at the fence before clearing, guiding or cutting. | Existing scene and sprites | 45 |
| The Lost Convoy (`east:72`) | cross the broken slab, follow the raised curb, move on, inspect the discovery, back | Explain what the convoy markings reveal and why the collapsed roadway offers no way forward. | Existing scene and sprites | 45 |
| Collapsing Lookout (`east:74`) | inspect the supports, climb the platform, pull down the loose cloth, pass under the concrete edge, move on, view the loose cloth, back | Preview the loose Cloth after checking the supports. Pulling it down remains a separate claim. | Cloth preview | 60 |
| Wild Bear (`east:75`) | fight, attempt to scare it away, observe the bear, retreat, leave | Observe the bear before deciding whether to back away or risk provoking it. | Existing scene and sprites | 25 |
| The Last Stop (`east:78`) | help reset the wheel, offer an energy bar, check the load from a distance, move on, inspect the discovery, back | Identify the loose wheel and distinguish bracing it from offering food. | Existing scene and sprites | 55 |
| Carrion Vultures (`early:143`) | skirt the carcass, fight, observe the vultures, leave | Observe the carcass and use the far shoulder to pass without approaching the vultures. | Existing scene and sprites | 20 |
| Rabid Badgers (`early:144`) | take the long way, fight, observe the badgers, leave | Identify the ground the badgers defend before taking the wider route. | Existing scene and sprites | 20 |
| Territorial Buck (`early:145`) | wait for the herd, fight, observe the herd, leave | Read the buck's behavior and wait outside its reach before passing. | Existing scene and sprites | 20 |
| Bat Colony (`early:149`) | wait until they settle, fight, observe the underpass, leave | Observe the flight path before waiting for the bats to clear the tunnel. | Existing scene and sprites | 20 |
| The Stranded Family (`early:172`) | repair the vehicle, donate food, donate medicine, donate materials, demand payment, ask what the family needs, leave | Ask what materials the stranded family needs and what supplies can help independently of the vehicle. | Existing scene and sprites | 35 |
| The Hunter'S Trap (`early:173`) | free the animal, kill the animal, salvage the trap, examine the trap, leave | Examine the jaws and chain before choosing how to release the trapped animal. | Existing scene and sprites | 25 |
| The Abandoned Trading Post (`early:174`) | take the supplies, leave supplies untouched, donate food, donate materials, investigate the owner, leave | Read the owner's note and compare donation, taking supplies and voluntary departure. | Existing scene and sprites | 60 |
| The False Scarecrow (`early:175`) | free the prisoner, question the prisoner, examine belongings, leave restrained, leave | Treat the label as evidence and leave room to question the prisoner before acting. | Existing scene and sprites | 25 |
| The Ant Colony (`early:176`) | fight the ant swarm, distract with food, grab the backpack, observe the ant trail, leave | Observe the ants' route and learn how food can draw them away before reaching for the bag. | Existing scene and sprites | 25 |
| The Buried Bunker (`early:177`) | enter the bunker, call down peacefully, search the entrance, listen at the hatch, leave, reassure the survivor, threaten the survivor, ask who is below | Listen at the hatch, then ask who is below without committing to reassurance or threats. | Existing scene and sprites | 45 |
| The Counterfeit Rations (`early:178`) | confront the merchant, demand compensation, warn travelers, ignore the scam, inspect the ration seals, leave | Inspect evidence of tampering before exposing the merchant or dealing with them directly. | Existing scene and sprites | 30 |
| The Graveside Gambler (`early:179`) | accept the wager, investigate the graves, threaten the gambler, leave, draw card 1, draw card 2, draw card 3, draw card 4, draw card 5, back, next round | Discover the empty marker without accepting the wager or affecting the minigame. | Existing Dead Man’s Draw table | 60 |
| The Traveling Taxidermist (`early:180`) | trade animal material, question the taxidermist, accuse him of murder, leave | Ask about the ring and learn which existing materials the taxidermist trades for. | Existing scene and sprites | 20 |

## Verification scope

The broad matrix used DEVTEST gameplay through a simulated DOM. The browser pass used representative encounters at 1440×900 and 390×844. The matrix exercised state-dependent routes and combat under controlled profiles, so its branch counts do not represent natural encounter frequency.

```sh
WEST_REGIONAL_ONLY=1 WEST_MENU_LIMIT=50 WEST_DEPTH=6 WEST_OUT=/tmp/route127-west-audit node route127/devtest/tests/west-gameplay-stress.cjs
```
