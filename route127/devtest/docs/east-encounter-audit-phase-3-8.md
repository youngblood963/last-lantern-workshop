# Route 127 — East roadside encounter audit

Phase 3.8 covers the 34 existing encounters classified as regional to East. Global encounters, settlements, fixed sites, and other regional presentations were excluded. Shared scenarios use East guidance while the player is on an East road.

## Before and after

- **The Dark Cellar.** Questioning the resident previously ended the encounter. He now answers through the closed door. Players can inspect the gap, offer food, reassure him, or withdraw afterward.
- **The Bone Collector.** Asking about trophies now leaves the recipes, trades, combat, and departure options available. A completed trade follows the native outcome.
- **The County Offices.** Inspecting Office 204 unlocks a short exchange with Caleb before the player chooses how to proceed. The native rescue and recruitment eligibility remain in place.
- **Rats in the Pantry.** Observing the cart identifies the ration and roof options and reveals a preview of the carrot. Searching the cache remains a separate claim.
- **The Fighting Ring and The Forgotten Arena.** The Lowlands return control now works during East visits. Players can return to the roadside menu or leave explicitly.
- **Fresh Meat.** Removed the two generic cargo and cab prompts. Observing the cargo doors explains the risk while leaving deliberate confrontation available.
- No new artwork files, rewards, quests, or encounter probabilities were introduced.

## Verification

- Baseline coverage was 1,826 actions. The revised matrix ran 2,268 actions across 34 encounters and 457 menu branches with five controlled profiles. It exercised 2,273 combat commands and recorded 193 victories and 21 defeats.
- The baseline found 8 distinct informational choices that ended a visit. The revised run recorded 0 unexpected informational exits, 0 routing failures and 0 menu cutoffs. The largest encounter menu contained nine choices.
- Chromium desktop and mobile checks cover sequential cellar dialogue and food consumption, the pantry Direct R2 portrait, mid-encounter save and reload, sign and journal return, the Collector's trade, Caleb's rescue, and watching an exhibition at each East arena before returning to its original menu.
- Northern, Industrial, and Seaport scope checks passed.
- A separate ranged profile covered 20 additional actions at The Shattered Silo, The Iron Harvest, and Fresh Meat without routing errors.
- Rollback point is `e7e31097df3e44502f94b358295459cd62b9ac83`, the pre-East main commit. Revert the East release and publish through the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions exercised | Guidance and continuity | Artwork | Actions tested |
| --- | --- | --- | --- | --- |
| The Dark Cellar (`early:7`) | reassure him, offer supplies, question him, threaten him, fight, inspect the cellar door, withdraw, back | Question the resident without leaving, and inspect how to talk or pass food through the door. Decisions about help and combat stay separate. | Existing scene and sprites | 75 |
| Rats In The Pantry (`early:47`) | fight rats, lure with ration, tip the cart, wait on roof, search food cache, observe the food cart, move on, view the crated carrot, back | Observe the rat pack and food cart. Preview the carrot before opening the cache, with native food costs and loot unchanged. | Existing pantry scene and Fresh Carrot preview | 88 |
| The Shattered Silo (`east:41`) | distract the boars with food, climb the outside ladder, search silo salvage, fight the boars, inspect the ladder, back away | Inspect ladder access and learn how the lower store can be reached separately from the boars. | Existing scene and sprites | 30 |
| The Iron Harvest (`east:0`) | shut down guidance system, distract and sneak, fight the combine, observe the combine, back away | Watch how the combine reacts to movement before choosing distraction, shutdown, combat, or withdrawal. | Existing scene and sprites | 25 |
| The Bone Hunters (`east:10`) | inspect flags, fight the hunters, back away | Read the flags for a clue about the hunters' snare. | Existing scene and sprites | 15 |
| The Bone Collector (`east:26`) | ask about the trophies, sell small bones for 2 bolts, sell animal bones for 4 bolts, sell raw meat for 3 bolts, fight the collector, learn serrated edge, learn bone plating, back away | Ask about trophies without ending the visit. The collector explains the existing bone recipes and meat trade. | Existing scene and sprites | 40 |
| The County Offices (`early:12`) | talk to harlan, inspect office 204, ask for signed clearance, force office 204, fight harlan, back away, ask about the voice | Inspect the chained office, then hear Caleb through the door. Clearance, combat and forcing the office remain separate. | Existing County Offices, Harlan, and Caleb artwork | 220 |
| Scratching In The Shed (`early:62`) | peer through gap, free the rabbit, harvest rabbit, search the shed, search the garden, move on, back, feed and adopt rabbit | Peer through the gap to learn what is trapping the rabbit while keeping shed and garden searches available. | Existing scene and sprites | 485 |
| The Sagging Farmhouse (`early:63`) | search the porch, risk the pantry, investigate upstairs, peek through keyhole, force the door, inspect the porch, move on, back | Inspect the porch and flooring from outside. The keyhole view distinguishes reconnaissance from opening the locked room. | Existing scene and sprites | 75 |
| The Missing Stairs (`early:37`) | knock on the door, search the landing, search the foundation, back away, view the canvas bag | Knock without leaving, then preview the canvas bag while both search options remain available. | Existing scene and Cloth preview | 40 |
| The Wheelbarrow (`early:40`) | move stones carefully, tip the wheelbarrow, observe the stone pile, back away | Observe movement among the stones and compare carefully moving them with tipping the load. | Existing scene and sprites | 20 |
| The Coin Well (`early:42`) | inspect the well rope, reinforce and descend, descend carefully, check the well footing, back away | Check the footing and identify Rope as a way to steady the descent before making either claim. | Existing scene and sprites | 25 |
| The Rain Barrel (`early:34`) | harvest greenhouse plants, sift the marbles, repair irrigation, take the growers food, gather water, inspect the irrigation, back away | Inspect the leaking irrigation line and see whether a prior repair is still supplying the beds. | Existing scene and sprites | 35 |
| The Garden Gnomes (`early:36`) | inspect the gnomes, look for snares, provoke the collector, back away | Follow the warning lines to the bells before deciding whether to provoke the collector. | Existing scene and sprites | 20 |
| The Burnt Library (`early:35`) | search medical books, search mechanical books, search childrens books, inspect the shelves, back away | Read the shelf contents to distinguish the medical, technical and children's sections. | Existing scene and sprites | 25 |
| The Last Orchard (`east:43`) | take one apple, reinforce the fence, harvest all apples, offer food to scavengers, persuade scavengers, confront scavengers, read the orchard sign, back away | Read the orchard rule and the materials that can reinforce the fence before harvesting or helping. | Existing scene and sprites | 40 |
| The Hanging Cage (`east:39`) | inspect the cages, interrogate silas, release silas, open the gear chest, fight silas, back away | Question Silas and inspect the cages while keeping his outcome separate from the gear chest. | Existing scene and sprites | 55 |
| The Fighting Ring (`east:29`) | watch a round, bet on a round, enter tournament, ask about ring rules, back away, scrapper, bruiser, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, back to encounter, attack, back off, Continue, All, Cancel, start next match, bet 10 bolts, bet 25 bolts, leave arena, the hammer | Ask about ring rules and return from the exhibition lobby to the original roadside menu. | Existing ring and exhibition art | 162 |
| The Forgotten Arena (`east:42`) | watch a round, bet on a round, enter tournament, read the old match board, back away, drifter, ironback, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, back to encounter, attack, back off, Continue, All, Cancel, start next match, challenge training device, bet 10 bolts, bet 25 bolts, leave arena, use item, Bandage, Energy Bars, gravekeeper | Read the qualifying roster and return from the exhibition lobby before choosing another action. | Existing arena and exhibition art | 194 |
| Fresh Meat (`east:65`) | inspect the truck, confront the butcher, observe the cargo doors, move on, back | Observe the cargo doors or inspect the truck before confronting the butcher. Remove the two misleading cargo and cab prompts. | Existing scene and sprites | 45 |
| The Last Special — Roadhouse Hash (`east:66`) | read the chalk wall, pry open the pantry, move on, view the roadhouse hash, back | Read the recipe and preview the dish before deciding whether to open the pantry. | Existing scene and Roadhouse Hash preview | 40 |
| Stones Under The Oak (`early:53`) | respect the memorial, leave one bolt, take offerings, move on, read the memorial note, back | Pay respects without ending the visit, then read the family note if desired. | Existing scene and sprites | 40 |
| The Honey Jar (`early:28`) | harvest honey, inspect beekeeper gear, back away, view the honey jar | Preview the honey after inspecting the beekeeper gear. Harvesting remains a separate risk. | Existing scene and Wild Honey preview | 35 |
| Cold Road Camp (`early:55`) | share a meal, barter for potato, help gather wood, rob traveler, talk to the camp traveler, back away, search the campsite, read the carved names | Ask about potatoes and identify the dry firewood independently of barter and salvage. | Existing scene and sprites | 24 |
| The Empty Bus Shelter (`early:58`) | sit and talk, say the buses are gone, offer a ration, open the tin, take the drawing, search ticket box, read the timetable, move on, back | Talk to the woman without losing other interactions, and hear the story of the yellow bus drawing when reading the timetable. | Existing scene and sprites | 120 |
| Dust Over The Schoolyard (`early:65`) | free the fawn, search the schoolyard, hunt an adult deer, approach the buck, observe the schoolyard, move on, back | Observe the fawn and the adults without approaching the buck. The clue reflects a completed rescue. | Existing scene and sprites | 65 |
| The Hanging Shoes (`early:24`) | read the notes, inspect the boots, search the roadside, back away | Interpret the warning on the boots and leave the memorial alone if preferred. | Existing scene and sprites | 20 |
| The Carousel Horse (`early:31`) | ride the horse, inspect music box, search hollow body, back away | Locate the seam under the saddle while keeping searching and climbing separate. | Existing scene and sprites | 20 |
| The Welded Bus (`east:16`) | play along with the route, ask about the sirens, fight mr pickens, back away | Follow the pretend route or ask about the sirens without ending the encounter. Keep the settled Pickens state. | Existing scene and sprites | 40 |
| The Rust Parade (`east:32`) | join the parade, repair the float, ask about the victory, scavenge around the parade, back away | Join the march or ask about the victory without leaving. Repair and salvage remain separate. | Existing scene and sprites | 45 |
| The Washed-Out Shoulder (`east:54`) | test the ground, take the wide path, inspect the discovery, observe the washout, back | Inspect the eroded shoulder and separate a discovery clue from the decision to test the ground. | Existing scene and sprites | 45 |
| Cornfield Stalkers (`early:166`) | retreat to open ground, fight, observe the corn rows, leave | Identify open ground outside the stalkers' cover before committing to retreat or combat. | Existing scene and sprites | 20 |
| Territorial Farmers (`early:167`) | explain you are passing, fight, ask where the boundary is, leave | Ask where the crop boundary is before explaining your intentions or leaving. | Existing scene and sprites | 20 |
| Feral Bull (`early:168`) | wait behind the fence, fight, observe the bull, leave | Observe the bull from the fence before choosing when to pass. | Existing scene and sprites | 20 |

## Verification scope

The gameplay matrix used a simulated DOM and fixed profiles. Representative browser visits ran at 1440 × 900 and 390 × 844. The matrix does not measure natural encounter frequency.

```sh
EAST_REGIONAL_ONLY=1 WEST_MENU_LIMIT=55 WEST_DEPTH=6 WEST_OUT=/tmp/route127-east-audit node route127/devtest/tests/west-gameplay-stress.cjs
```
