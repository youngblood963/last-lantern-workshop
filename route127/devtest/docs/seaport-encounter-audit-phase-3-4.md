# Route 127 — Seaport roadside encounter audit

Phase 3.4 applies to DEVTEST. This review covers all 19 roadside encounters classified for SEAPORT on the active road segment. The distinct Causeway region, Global pool, town interiors and PLAYTEST are outside the release.

## Before and after

- **Fence Artist.** Talking to Enid used to close the visit. Her conversation now explains the missing scrap and keeps help, dismantling and departure available.
- **Milepost Cache.** The lid and drainage opening used to be presented without showing they lead to the same cache. An inspection now explains the two approaches and unlocks a Bandage preview. Closing the preview returns to the same visit. The existing one-time claim still controls both approaches.
- **Dockside Pirates.** The player can now ask the toll before deciding whether to pay. Successful payment retains the six-Bolt charge and explains how the pirates open the road.

## Verification

- The baseline exercised 641 gameplay actions. The revised pass exercised 756 actions across 190 scenario and menu contexts, including 130 native combat victories. It reported zero premature informational exits, routing failures, stranded menus or branch cutoffs.
- The additional ranged-weapon run passed 60 actions across Floodlight Sweep and Tactical Sniper. The scope regression confirmed that the shared gull encounter has the original Causeway menu and that Central still offers the existing Enid dialogue.
- Desktop and mobile browser checks exercised Enid’s conversation and voluntary departure, the road-sign map and Quest HUD journal during the encounter, contextual R2 artwork, save/reload and the one-time cache claim.
- Rollback point is `ffab95ef58476c81cab25270e8e2ee25c1d05dc1`. Revert this release and publish through the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions reviewed | Guidance and continuity | Artwork | Verified actions |
| --- | --- | --- | --- | --- |
| Unauthorized Cargo (`east:57`) | inspect the forklift, fight, use the cargo barrier, move on | Forklift inspection explains that the barrier damages the machine before an intentional fight. | Existing forklift scene. | 20 |
| Floodlight Sweep (`east:60`) | inspect the drone, fight, shoot the floodlight, use shipping containers for cover, move on | Drone inspection distinguishes the ranged floodlight shot from taking cover by the shipping containers. | Existing drone scene. | 25 |
| The Crab Trap (`east:62`) | observe the container, fight, move on | Observing the container identifies what blocks the service box, leaving fight and departure available. | Existing swarm presentation. | 15 |
| Tactical Sniper (`east:63`) | find cover, return fire, flank the sniper, observe the firing lane, retreat, fight, leave | Observe the lane before taking cover, returning fire, flanking or withdrawing. | Existing sniper presentation. | 35 |
| Scrap Crab Nest (`east:64`) | inspect the nest, fight, move on | Nest inspection distinguishes the guardian from salvage under the drum. The fight remains deliberate. | Existing Nest Guardian sprite. | 15 |
| Abandoned Sedan (`early:3`) | search cabin, force trunk, check under car, inspect the sedan, move on | Inspect the cabin, jammed trunk and cut fuel line before choosing a salvage route. | Existing sedan scene. | 25 |
| The Fence Artist (`early:43`) | talk to enid, help with scrap metal, dismantle the sculpture, back away | Enid explains why she needs scrap. Talking now preserves the help, dismantle and departure choices. | Existing Enid and sculpture artwork. | 35 |
| The Fighting Ring (`east:29`) | watch a round, bet on a round, enter tournament, back away, scrapper, bruiser, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, bet 10 bolts, bet 25 bolts, leave arena, the hammer | Reviewed the distinct spectating, betting, registration, tournament and departure outcomes. | Existing arena scene and fighters. | 152 |
| The Forgotten Arena (`east:42`) | watch a round, bet on a round, enter tournament, back away, drifter, ironback, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, challenge training device, bet 10 bolts, bet 25 bolts, leave arena, gravekeeper | Reviewed the distinct exhibition, wager, training-device and tournament paths. | Existing arena scene and fighters. | 184 |
| Shattered Glass (`east:68`) | open the cabinet, examine the bootprints, move on, view the windshield | Bootprint inspection unlocks a windshield preview. Opening the cabinet remains the only claim action. | Existing Shattered Glass scene and windshield sprite. | 35 |
| The Buried Freight (`east:2`) | open normal container, open sealed container, open buried container, inspect the stacked containers, back away | Inspect the stack to distinguish the three containers before choosing a risk. | Existing freight scene. | 25 |
| Milepost Cache (`east:69`) | lift the cache lid, check the drainage slot, inspect the milepost, move on, view the wrapped bandage | Inspect the two openings and optionally preview the Bandage. They lead to the same cache and one existing claim. | Existing Milepost Cache scene and Bandage sprite. | 45 |
| The Washed-Out Shoulder (`east:54`) | test the ground, take the wide path, inspect the discovery, observe the washout, leave | Observe the unstable edge and separate the Watchtower Ruins lead from either crossing choice. | Existing animated washout artwork. | 25 |
| Toxic Cargo (`east:73`) | reach for the service pouch, circle upwind, observe the leak, move on | Observe the leak to identify the upwind route before attempting either retrieval. | Existing cargo scene. | 20 |
| Coast Road Scavenger (`east:159`) | fight, take cover, observe the roadside wreck, back away | Observe which side of the wreck gives cover before passing, fighting or departing. | Existing scavenger sprite. | 20 |
| Harbor Security Drone (`east:160`) | fight, take cover, observe the search optic, back away | Observe the sweep before deciding whether to use cover or engage the drone. | Existing harbor drone sprite. | 20 |
| Dockside Pirates (`early:169`) | pay six bolts, fight, ask about passage, leave | Ask the price before paying, fighting or leaving. Successful payment explains how the pirates clear the passage. | Existing pirate sprites. | 20 |
| Shipwreck Scavengers (`early:170`) | yield the claim, fight, ask what they claim, leave | Ask what the group claims before yielding or fighting. A peaceful departure now describes what the group does. | Existing scavenger presentation. | 20 |
| Aggressive Seagulls (`early:171`) | guard your food, fight, observe the gulls, leave | Observe what attracts the gulls before guarding the pack, fighting or leaving. The shared Causeway encounter retains its original menu. | Existing gull sprites. | 20 |

## Outstanding concerns

The audited Seaport encounters had no unresolved release blockers. All artwork was reused.

```sh
SEAPORT_REGIONAL_ONLY=1 COASTAL_MENU_LIMIT=50 COASTAL_DEPTH=6 COASTAL_OUT=/tmp/route127-seaport-audit node route127/devtest/tests/coastal-gameplay-stress.cjs
node route127/devtest/tests/seaport-guidance-scope.cjs
```
