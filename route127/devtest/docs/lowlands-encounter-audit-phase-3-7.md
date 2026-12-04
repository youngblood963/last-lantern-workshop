# Route 127 — Lowlands roadside encounter audit

Phase 3.7 covers the 23 existing regional roadside encounters classified in the Lowlands. Shared encounters select Lowlands guidance from the active road segment. Global encounters, fixed sites, settlement interactions, and other regional presentations are outside this release.

## Before and after

- **The Fighting Ring and The Forgotten Arena.** Players could leave the exhibition lobby for the road or continue into arena activities. Back to Encounter now restores the original roadside choices. Back Away still leaves the visit. The referee and match board explain the rules before the player watches, bets, or enters.
- **The Crane Nest.** Watching now identifies the Wire and the birds' reach. The optional inventory portrait leaves the Wire in the nest and does not grant a reward.
- **The Quicksand Cut.** Inspection now reflects the rescue outcome. Rescuing the scavenger and retrieving the satchel keep their separate native one-time rewards.
- **The Dominion Survey.** Examining the measurements reveals an optional field report. The report clarifies the unresolved bridge survey. Searching for evidence still makes the native salvage claim.
- No encounter actions were removed. Travel, combat, tournament and encounter reward rules retain their existing handlers. This release reuses existing artwork.

## Verification

- The pre-change run covered 989 actions. The revised run covered 1,233 actions through native encounter menus across all 23 scenarios and five profiles. It exercised 276 menu branches and 1,047 combat commands, including 95 combat victories and 39 defeats. There were no routing issues, unexpected informational exits or menu cutoffs.
- The profiles cover supplied day and night visits, empty packs and higher-level characters. Quicksand was rerun after the post-rescue copy correction. The largest observed encounter menu contained seven choices.
- Chromium browser checks use desktop and mobile viewports. They exercise the Crane Nest Wire preview via Direct R2, a mid-encounter save and reload, map and journal continuity, the separate Quicksand rewards, returning after watching an exhibition at both arenas, and the Dominion Survey and Sunken Chapel entry. The full arena exhibition is timed, so browser checks cover the real wait and return controls.
- The Northern, Industrial and Seaport scope checks and Sunken Chapel procedural-layout check passed.
- Rollback point is `91edc724bcd49ce7ddf8fef458cd6f1be7767c0b`, the pre-Lowlands main commit. Revert the Lowlands release and use the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions exercised | Guidance and continuity | Artwork | Actions tested |
| --- | --- | --- | --- | --- |
| The Crane Nest (`east:36`) | watch the birds, search the nest, fight the birds, back away, view the nest wire | Watching identifies the nest wire and the birds' reach. A separate preview shows the existing Wire sprite without claiming it. | Existing nest scene and Wire preview | 45 |
| Marsh Dog Pack (`east:59`) | observe the pack, fight, intimidate the pack, distract with food, move on, back | Explain the food options and the risk of intimidation before fighting or reaching the den. | Existing scene and sprites | 55 |
| The Crab Trap (`east:62`) | observe the container, fight, move on, back | Clarify why reaching the service box means dealing with the swarm. | Existing scene and sprites | 35 |
| Scrap Crab Nest (`east:64`) | inspect the nest, fight, move on, back | Distinguish the guardian from the equipment pouch so players can choose whether to fight. | Existing scene and sprites | 35 |
| Drainage Culvert (`early:14`) | enter culvert, reach from edge, search bank, inspect the culvert edge, move on, back | Inspect the wet entrance, the reachable coil, and the route to the deeper cache without choosing a search. | Existing scene and sprites | 55 |
| The Rain Barrel (`early:34`) | harvest greenhouse plants, sift the marbles, repair irrigation, take the growers food, gather water, inspect the irrigation, back away | Inspect the split irrigation line and learn what Wire repairs. The clue reflects whether water is flowing again. | Existing scene and sprites | 35 |
| The Sunken Chapel (`east:27`) | repair the pump, dive with rope, dive without rope, inspect the pump platform, leave chapel, back, begin exploration | Inspect the pump platform while at the surface. The inspection disappears once diving starts. | Existing chapel and underwater maze | 85 |
| The Ash Procession (`east:4`) | follow the procession, help carry the coffin, observe from the road, back away | Observe the procession and compare following with offering to carry the coffin. | Existing scene and sprites | 20 |
| The Fighting Ring (`east:29`) | watch a round, bet on a round, enter tournament, ask about ring rules, back away, scrapper, bruiser, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, back to encounter, attack, back off, Continue, All, Cancel, start next match, bet 10 bolts, bet 25 bolts, leave arena, the hammer | Ask the referee about the three bouts and the equipment restriction. Return from the exhibition lobby to the same roadside menu or leave explicitly. | Existing ring and exhibition fighter sprites | 162 |
| The Forgotten Arena (`east:42`) | watch a round, bet on a round, enter tournament, read the old match board, back away, drifter, ironback, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, back to encounter, attack, back off, Continue, All, Cancel, start next match, challenge training device, bet 10 bolts, bet 25 bolts, leave arena, use item, Bandage, Energy Bars, gravekeeper | Read the qualifying roster and distinguish the training device from the championship. Return from the exhibition lobby without leaving the encounter. | Existing arena and exhibition fighter sprites | 194 |
| Washout Salvage (`early:1`) | open toolbox, strip cable, help scavenger, steal generator part, ask about the generator, move on, back | Ask what the scavenger offers for freeing the generator before disturbing it or choosing other salvage. | Existing scene and sprites | 65 |
| The Tar Pool (`east:31`) | use rope or pole, wade to sealed case, search the shoreline, inspect the tar line, back away | Inspect the tar line and compare using a tool, wading, and searching the shore separately. | Existing scene and sprites | 25 |
| The Spring Trap (`east:71`) | inspect the warning, disarm the mechanism, force the lid, leave untouched, move on, back | Explain how the trigger works. Disarming, forcing the lid, and leaving stay distinct. | Existing scene and sprites | 55 |
| The Lime Fog (`east:28`) | cover face with cloth, wait for the wind, search the plant stash, observe the lime fog, back away | Read the gusts before using Cloth, waiting, or reaching for the hidden stash. | Existing scene and sprites | 25 |
| The Quicksand Cut (`east:19`) | inspect the wagon, rescue with rope, try improvised rescue, take the satchel, back away | Inspect the wagon before choosing a rescue or taking the satchel. Inspection now acknowledges a successful rescue and its remaining choices. | Existing scene and sprites | 77 |
| The Dominion Survey (`east:77`) | study the family markings, salvage the loose panel, move on, examine the measurements, search for additional evidence, back, read the field report | Examine the bridge measurements and read the field report in sequence. Searching for evidence remains the separate salvage choice. | Existing Dominion Survey illustration | 90 |
| River Of Fire (`east:52`) | pick through the clear path, smother an edge with cloth, take the safe way around, inspect the red mitten, observe the fire line, back | Inspect the fire line and distinguish the drainage ledge, the exposed gap, and the Cloth option. | Existing scene and sprites | 55 |
| Alligators (`early:160`) | stay on dry ground, fight, observe the flooded shoulder, leave | Identify the raised roadbed as a route away from the flooded verge. The native dry-ground outcome remains. | Existing scene and sprites | 20 |
| Water Moccasins (`early:161`) | probe the grass, fight, observe the grass, leave | Read movement in the grass before probing or starting combat. | Existing scene and sprites | 20 |
| Backwoods Cannibals (`early:162`) | escape through the reeds, fight, observe the camp, leave | Observe where the hunters are watching and how the reeds cover a retreat. | Existing scene and sprites | 20 |
| Snapping Turtles (`early:163`) | step around them, fight, observe the muddy crossing, leave | Observe the dry edge outside snapping range before taking it or fighting. | Existing scene and sprites | 20 |
| Giant Mosquitoes (`early:164`) | shelter from the swarm, fight, observe the swarm, leave | Assess where the swarm gathers before waiting under cover or fighting. | Existing scene and sprites | 20 |
| Hostile Swamp Dwellers (`early:165`) | pay six bolts, fight, ask about the plank crossing, leave | Ask about the crossing price and leave payment as a separate choice. | Existing scene and sprites | 20 |

## Verification scope

The menu matrix replayed fixed profiles through the gameplay dispatcher with a simulated DOM. The browser checks covered representative visits at 1440 × 900 and 390 × 844. Natural spawn frequency and the full distribution of outcomes were outside the gameplay matrix.

```sh
LOWLANDS_REGIONAL_ONLY=1 WEST_MENU_LIMIT=55 WEST_DEPTH=6 WEST_OUT=/tmp/route127-lowlands-audit node route127/devtest/tests/west-gameplay-stress.cjs
```
