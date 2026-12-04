# Route 127 — Northern roadside encounter audit

Phase 3.2 applies to DEVTEST and follows the Central report format. The scope covers all 26 encounters with explicit Northern regional classification when encountered on a Northern road. Shared encounters use their original presentation outside the approved Northern and Central regions. Global encounters, settlements and PLAYTEST are outside this release.

## Before and after

- **Bone Collector.** Asking about the trophies used to return the player to the road. The reply now identifies what the collector wants and leaves the trade, recipe and departure actions available.
- **Black Snow.** The opening choice previously jumped straight to purchase, aid or confrontation. The player can inspect the injury and ask the price before making either commitment.
- **Collapsing Lookout.** The safe pull and risky climb remain distinct. Inspecting the supports now reveals a visual preview of the accessible Cloth. Closing it returns to those same choices without claiming the item.

## Scenario-by-scenario record

| Encounter / ID | Interactions reviewed | Improvements, continuity and removals | Artwork | Verification |
| --- | --- | --- | --- | --- |
| Salt On The Road (`early:29`) | inspect circle, sit in the chair, scatter salt, observe the salt line, back away | Observe the salt line before sitting or scattering it. Existing note, tin claim and combat choices retained. | Existing chair and regional art. | 25 gameplay actions passed |
| The Cinder Wolves (`east:23`) | scare with fire or noise, distract with food, fight the pack, observe the pack, back away | Observe the wolves to weigh a food distraction against the noise gamble. | Existing wolf sprites. | 25 gameplay actions passed |
| The Quarry Lift (`east:12`) | drop the suspended beam, intimidate the gang, fight the chain gang, inspect the quarry lift, back away | Inspect the hanging beam before deciding whether to drop it, bluff or fight. | Existing quarry and gang art. | 25 gameplay actions passed |
| The Bone Hunters (`east:10`) | inspect flags, fight the hunters, back away | Explain how the inspected snare can help during combat. | Existing Bone Hunter sprites. | 15 gameplay actions passed |
| The Salt Miners (`east:22`) | fight the saltmaster, observe the salt sleds, back away | Observe the two guards and workers before initiating combat. Marlow’s rescue remains with the native encounter. | Existing salt quarry and rescue presentation. | 274 gameplay actions passed |
| The Road Eater (`east:14`) | shut down the controls, lure it into the tunnel, fight the machine, observe the cutting machine, back away | Observe the cutter, vibration and controls before choosing an approach. | Existing machine presentation. | 25 gameplay actions passed |
| The Bone Collector (`east:26`) | ask about the trophies, sell small bones for 2 bolts, sell animal bones for 4 bolts, sell raw meat for 3 bolts, fight the collector, learn serrated edge, learn bone plating, back away | Asking about trophies stays open and explains which bones and meat the collector wants. Trades and recipes remain available. | Existing Bone Collector sprite. | 40 gameplay actions passed |
| Abandoned Sedan (`early:3`) | search cabin, force trunk, check under car, inspect the sedan, move on, back | Inspect the sedan to distinguish its cabin, trunk and fuel line. All original salvage paths remain. | Existing sedan scene. | 55 gameplay actions passed |
| The Black Snow (`east:13`) | buy two coins for 110 bolts, heal the scavenger, threaten the scavenger, fight the scavenger, search the burning truck, examine the scavenger, back away, ask about the coins | Examine the wounded scavenger and unlock an optional question about the coin price. Healing, trading, threatening and truck salvage remain separate. | Existing Black Snow presentation. | 75 gameplay actions passed |
| The Hanging Cage (`east:39`) | inspect the cages, interrogate silas, release silas, open the gear chest, fight silas, back away | Silas’s interrogation stays open with native rewards and story flags. Inspecting clarifies that the chest and prisoner are separate decisions. | Existing cage presentation. | 55 gameplay actions passed |
| The Fighting Ring (`east:29`) | watch a round, bet on a round, enter tournament, back away, scrapper, bruiser, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, bet 10 bolts, bet 25 bolts, leave arena, the hammer | Spectating, wagers, registration, combat and departure already offer distinct outcomes. | Existing Fighting Ring scene and fighters. | 152 gameplay actions passed |
| The Forgotten Arena (`east:42`) | watch a round, bet on a round, enter tournament, back away, drifter, ironback, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, challenge training device, bet 10 bolts, bet 25 bolts, leave arena, gravekeeper | Exhibitions, wagers, tournament registration and training already offer distinct outcomes. | Existing Forgotten Arena scene and fighters. | 184 gameplay actions passed |
| Fresh Meat (`east:65`) | inspect the truck, confront the butcher, observe the cargo doors, move on, back, search the cab, investigate the cargo | Replace the repetitive cargo warning and unusable cab search with a tactical observation. Existing inspection, fight and departure preserved. | Existing truck presentation. | 45 gameplay actions passed |
| Milepost Cache (`east:69`) | lift the cache lid, check the drainage slot, inspect the milepost, move on, back | Inspect the two approaches to a single cache. Existing one-time rewards and lockout are preserved. | Existing cache presentation. | 45 gameplay actions passed |
| Overturned Maintenance Cart (`east:70`) | strip the battery leads, search the tool tray, inspect the battery cradle, move on, back | Inspect the battery cradle and preview the existing quest item while retrieval is offered. Previewing leaves the part in place. | Existing cart and Corvette Battery item art. | 45 gameplay actions passed |
| Cold Road Camp (`early:55`) | share a meal, barter for potato, help gather wood, rob traveler, talk to the camp traveler, back away, search the campsite, read the carved names | Talk with the traveler in the occupied variant. Reading names at the empty camp points out the sheltered tarp. | Existing camp presentation. | 24 gameplay actions passed |
| The Collapsed Dam (`east:5`) | cross the cable, jump the fracture, find a safe passage, search maintenance station, inspect the spillway, back away | Inspect the spillway for the rope-assisted cable crossing and maintenance route. Native risks and salvage remain. | Existing dam presentation. | 30 gameplay actions passed |
| The Chain Bridge (`east:15`) | reinforce with rope, cross the bridge, search the gorge shack, inspect the chain bridge, back away | Inspect the bridge to see whether the permanent handline is installed and what Rope would do. | Existing animated Chain Bridge. | 25 gameplay actions passed |
| The Dust Horses (`east:40`) | clear the snagged fence, cut the guardrail, redirect the herd, search the saddlebag, observe the herd, back away, calm the horse, leave the horse, back | Observe the blocked herd before committing to a rescue path. The native horse offer and saddlebag stay separate. | Existing Dust Horses presentation. | 45 gameplay actions passed |
| The Lost Convoy (`east:72`) | cross the broken slab, follow the raised curb, move on, inspect the discovery, back | The convoy clue points toward Northern Ridge while making clear that this damaged road offers no onward route. | Existing convoy presentation. | 45 gameplay actions passed |
| Collapsing Lookout (`east:74`) | inspect the supports, climb the platform, pull down the loose cloth, pass under the concrete edge, move on, view the loose cloth, back | Inspect the supports to unlock a preview of the reachable cloth before choosing between a safe pull and a risky climb. Back restores the encounter. | Existing lookout and Cloth item art. | 60 gameplay actions passed |
| Wild Bear (`east:75`) | fight, attempt to scare it away, observe the bear, retreat, leave | Observe the bear before deciding whether to retreat, scare or fight. | Existing bear sprites. | 25 gameplay actions passed |
| Mountain Poachers (`early:140`) | pay six bolts, fight, ask about the toll, leave | Ask the poachers about the six-Bolt toll before deciding. Successful payment names the passage they open. | Existing poacher sprites. | 20 gameplay actions passed |
| Territorial Survivalists (`early:141`) | lower your weapon, fight, ask who lives here, leave | Ask who occupies the shelter before lowering your weapon. Peaceful passage now describes what the group does. | Existing survivalist sprites. | 20 gameplay actions passed |
| Mountain Lions (`early:142`) | give it space, fight, observe the ledge, leave | Observe the ledge and withdrawal route. The peaceful outcome explains where the animal remains. | Existing mountain lion sprites. | 20 gameplay actions passed |
| Bat Colony (`early:149`) | wait until they settle, fight, observe the underpass, leave | Observe the flight path before waiting or fighting. The peaceful option now explains why the tunnel clears. | Existing bat sprites. | 20 gameplay actions passed |

## Verification and release boundaries

- The baseline executed 1,241 gameplay actions. The revised matrix passed 1,419 gameplay actions across 322 scenario, profile and menu-path combinations, with 374 native combat victories. It reported zero informational exits, routing issues or branch cutoffs.
- The regional gameplay harness exercises the actual graphical dispatcher from normal encounter arrival, including supplied and empty backpacks, daytime and nighttime, and returning characters. Informational actions that clear the pending visit are reported separately.
- Desktop and mobile browser passes opened the Bone Collector interaction, checked sign/map and HUD/journal continuity in the active visit, and exercised the Lookout's artwork preview, save and reload, native Cloth retrieval and one-time claim restriction.
- Existing combat, travel, spawn rates and reward policies remain authoritative. The cross-region presentation checks use the same registry and road positions as the running game.
- Rollback point is `21d80d219bcbf63e90875539cd669b408e4d93ca`. Revert the Northern merge and publish through the existing Pages workflow to roll back the release.

Run the Northern verification matrix from the repository root:

```sh
NORTHERN_REGIONAL_ONLY=1 NORTHERN_MENU_LIMIT=50 NORTHERN_DEPTH=6 NORTHERN_OUT=/tmp/route127-north-audit node route127/devtest/tests/northern-gameplay-stress.cjs
```

## Outstanding concerns

The Northern matrix and browser checks found no outstanding release blockers. Existing artwork was reused throughout.
