# Route 127 — Causeway roadside encounter audit

Phase 3.5 applies to DEVTEST. The active Causeway segment determines scope for the 19 explicitly classified roadside encounters. Global encounters, settlement interiors and PLAYTEST are outside this release.

## Before and after

- **Powder Monkey.** Talking the bomber down already settled the encounter when it succeeded. Players can now observe safely before choosing that negotiation, sneaking, fighting or leaving. The negotiation still uses the original success and failure branches.
- **Milepost Cache.** Players can inspect both access points and preview the Bandage without taking it. The lid and drainage opening still share a single claim.
- **Salvage Yard Ledger.** Listening at the jammed side door adds a clue before deciding whether to open it. Reading the ledger or listening does not claim a reward.
- **Lime Fog.** Observation shows how the gusts change visibility and which choices use Cloth or risk reaching the stash.

## Verification

- The baseline exercised 200 actions in daytime and nighttime. The revised matrix ran 540 actions across four profiles, including an empty backpack and a returning character. It completed 57 native combat victories and found zero informational exits, routing failures, stranded menus or branch cutoffs.
- The separate ranged run passed 44 actions for Floodlight Sweep and Powder Monkey. The existing scope regressions preserve Central and Industrial behavior and verify that shared gull guidance appears only in the Seaport and Causeway regions.
- Desktop and mobile browser checks covered Powder Monkey observation and departure, map and Quest HUD continuity, the Milepost R2 Bandage preview, save/reload and its one-time claim.
- Rollback point is `d78ab5066c4ef19e3957b390f36b1f325caa5125`. Revert this release and publish through the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions reviewed | Guidance and continuity | Artwork | Verified actions |
| --- | --- | --- | --- | --- |
| Unauthorized Cargo (`east:57`) | inspect the forklift, fight, use the cargo barrier, move on | See why the barrier damages the forklift before choosing to engage. | Existing forklift scene. | 16 |
| Floodlight Sweep (`east:60`) | inspect the drone, fight, shoot the floodlight, use shipping containers for cover, move on | Distinguish the ranged shot from shipping-container cover before engaging the drone. | Existing drone scene. | 20 |
| The Crab Trap (`east:62`) | observe the container, fight, move on | Locate the service box behind the swarm while leaving fight and withdrawal available. | Existing swarm presentation. | 12 |
| Scrap Crab Nest (`east:64`) | inspect the nest, fight, move on | Identify the guardian and the equipment pouch as separate parts of the encounter. | Existing Nest Guardian sprite. | 12 |
| Abandoned Sedan (`early:3`) | search cabin, force trunk, check under car, inspect the sedan, move on | Distinguish the cabin, trunk and fuel line before committing to salvage. | Existing sedan scene. | 20 |
| The Silent Picnic (`early:41`) | play queen e6, play queen g7, play king e6, search hollow piece, read the chess position, back away, open secret compartment, play queen e3, play queen g2, play king e3, play queen d6, play queen b7, play king d6 | Read the current chess position without making a move. The existing puzzle and separate claims stay authoritative. | Existing picnic presentation. | 156 |
| The Black Snow (`east:13`) | buy two coins for 110 bolts, heal the scavenger, threaten the scavenger, fight the scavenger, search the burning truck, examine the scavenger, back away, ask about the coins | Inspect the injury and ask about the coins before treating, buying or fighting. | Existing Black Snow scene. | 60 |
| Milepost Cache (`east:69`) | lift the cache lid, check the drainage slot, inspect the milepost, move on, view the wrapped bandage | See that both openings lead to one cache and preview the wrapped Bandage. Lifting or reaching still makes the native claim. | Existing cache scene and Bandage sprite. | 36 |
| Overturned Maintenance Cart (`east:70`) | strip the battery leads, search the tool tray, inspect the battery cradle, move on | Inspect the cradle and preview the battery when Murphy still needs it. Retrieving it remains separate. | Existing cart scene and Corvette Battery sprite. | 16 |
| The Glass Field (`east:1`) | cross carefully, take the safe detour, clear a path with tool, observe the glass field, back away | Observe the glass to compare a tool-assisted crossing with a detour. | Existing regional scenery. | 20 |
| The Lime Fog (`east:28`) | cover face with cloth, wait for the wind, search the plant stash, observe the lime fog, back away | Read the wind before waiting, using Cloth or risking the stash. | Existing fog presentation. | 20 |
| The Washed-Out Shoulder (`east:54`) | test the ground, take the wide path, inspect the discovery, observe the washout, leave | Observe the undermined shoulder. The Watchtower Ruins clue still records separately from the crossing. | Existing animated washout artwork. | 20 |
| Toxic Cargo (`east:73`) | reach for the service pouch, circle upwind, observe the leak, move on | See the dry upwind approach before committing to either service-pouch retrieval. | Existing cargo scene. | 16 |
| The Last Stop (`east:78`) | help reset the wheel, offer an energy bar, check the load from a distance, inspect the discovery, move on | Identify the loose wheel and check the load before helping, sharing food or leaving. | Existing Last Stop scene. | 20 |
| The Powder Monkey (`east:158`) | talk down the bomber, sneak past the bomber, shoot the explosive satchel, fight the bomber, observe the bomber, back away | Observe the bomber before committing. Calming, sneaking, ranged intervention and direct combat keep their existing outcomes. | Existing bomber artwork. | 24 |
| Coast Road Scavenger (`east:159`) | fight, take cover, observe the roadside wreck, back away | Identify the lower side of the wreck as cover before slipping past or fighting. | Existing coast scavenger sprite. | 16 |
| Harbor Security Drone (`east:160`) | fight, take cover, observe the search optic, back away | Watch where the search optic sweeps before choosing cover, combat or departure. | Existing harbor drone sprite. | 16 |
| Aggressive Seagulls (`early:171`) | guard your food, fight, observe the gulls, leave | Observe what the gulls are diving at. Guarding the pack and fighting remain available. | Existing gull sprites. | 16 |
| The Salvage Yard Ledger (`early:191`) | investigate the records, search for survivors, steal the payment stash, destroy the ledger, listen at the side door, leave | Listen at the side door to learn someone is inside. Reading the ledger, searching for survivors and deciding what to do with the records are separate actions. | Existing salvage yard presentation. | 24 |

## Outstanding concerns

The audited Causeway encounters had no unresolved release blockers. All artwork was reused.

```sh
CAUSEWAY_REGIONAL_ONLY=1 COASTAL_MENU_LIMIT=50 COASTAL_DEPTH=6 COASTAL_OUT=/tmp/route127-causeway-audit node route127/devtest/tests/coastal-gameplay-stress.cjs
```
