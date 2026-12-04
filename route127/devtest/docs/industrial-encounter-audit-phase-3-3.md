# Route 127 — Industrial roadside encounter audit

Phase 3.3 applies to DEVTEST. The registry identifies 48 encounters with an explicit Industrial classification. The active road region sets the scope when an encounter is shared. Fixed sites, settlement interactions, Global encounters and PLAYTEST are outside the release.

## Before and after

- **The Hollow Statue.** Both Clara dialogue choices used to end the visit. Players can now hear her story, ask about Daniel and then decide whether to search the statue or leave.
- **Factory Whistle.** Investigating the signal used to start the drone fight. Investigation now describes the patrol from cover. Approaching the warning cabinet deliberately starts the original encounter, while watching for the docked drone preserves the safe salvage route.
- **The Last Fax Machine.** Investigating HR previously awarded packing cloth as part of the inspection. Observing the paperwork is now free. Salvage HR Packing Cloth gives the same one-time award and ends the visit intentionally.
- **Collapsing Catwalk.** Examining the supports unlocks a Wire art preview. Back returns to the same visit. Stabilizing the support still costs one Wire.

## Verification

- The baseline executed 1,163 gameplay actions. The revised matrix completed 1,395 gameplay actions across 301 scenario and menu contexts, including 200 combat victories. It recorded zero premature informational exits, routing failures, stranded menus or branch cutoffs.
- The harness uses the graphical dispatcher on normal encounter arrival with supplied and empty backpacks and daytime and nighttime profiles. Browser checks verified safe investigation, deliberate Factory Whistle combat, map and journal continuity, R2 item artwork, reload, one-time salvage and the nine-button limit on desktop and mobile.
- A separate scope regression verified the Salvage Yard Ledger keeps its original menu on the Causeway, Clara keeps her Central guidance, and the Global dog encounter does not acquire Industrial actions. The Northern scope check also passed.
- Existing encounter rules, rewards and artwork remain authoritative. Major artwork additions and game balance changes were outside the assignment.
- Rollback point: `f8a0ad47d917f3f1563621f87d892045a7074b2f`. Revert the Industrial merge and publish through the existing Pages workflow.

## Scenario-by-scenario record

| Encounter / ID | Interactions reviewed | Guidance and continuity | Artwork | Verified actions |
| --- | --- | --- | --- | --- |
| The Wreckers (`early:22`) | fight wreckers, bargain for medicine, steal supplies, ask about the medicine, back away | Ask about medicine before choosing to bargain, steal or fight. | Existing scene presentation | 20 |
| The Scrap Claim (`early:48`) | inspect traps, disable traps, negotiate four bolts, intimidate, fight claimant, back away | Trap inspection explains the route to the wreck and the option to disable the trap. | Existing scene presentation | 44 |
| Broken Cleaner Bot (`early:51`) | fight cleaner, jam brush with stick, wait for battery, salvage the control circuit, repair cleaner, observe the cleaner, move on | Observe the jam before deciding whether to wait, salvage or spend repair materials. | Existing scene presentation | 28 |
| The Iron Choir (`east:6`) | silence valves with rope, sneak past the valves, ring the valves, fight the raiders, inspect the hanging valves, back away | Inspection explains how the valves act as an alarm and which choice rings them. | Existing scene presentation | 24 |
| The Road Eater (`east:14`) | shut down the controls, lure it into the tunnel, fight the machine, observe the cutting machine, back away | Observe the controls and vibration path before committing to shutdown or lure. | Existing scene presentation | 20 |
| Unauthorized Cargo (`east:57`) | inspect the forklift, fight, use the cargo barrier, move on | Explain what the cargo barrier does before the fight and that the forklift stays active. | Existing scene presentation | 16 |
| Floodlight Sweep (`east:60`) | inspect the drone, fight, shoot the floodlight, use shipping containers for cover, move on | Inspection distinguishes a ranged floodlight shot from taking cover. | Existing scene presentation | 20 |
| Tactical Sniper (`east:63`) | find cover, return fire, flank the sniper, observe the firing lane, retreat, fight, leave | Observe the firing lane before taking cover, flanking or leaving. | Existing scene presentation | 28 |
| Drainage Culvert (`early:14`) | enter culvert, reach from edge, search bank, inspect the culvert edge, move on | Inspect from outside to distinguish the reachable wire from the deeper cache. | Existing scene presentation | 20 |
| Cemetery Of Tires (`early:27`) | enter tire maze, read the maze entrance, leave maze, leave | Read the entrance without entering. The existing maze and tire recovery still handle all rewards. | Existing scene presentation | 16 |
| The Black Snow (`east:13`) | buy two coins for 110 bolts, heal the scavenger, threaten the scavenger, fight the scavenger, search the burning truck, examine the scavenger, back away, ask about the coins | Examine the injury and ask about the price before aid, purchase or confrontation. | Existing scene presentation | 60 |
| The Hanging Cage (`east:39`) | inspect the cages, interrogate silas, release silas, open the gear chest, fight silas, back away | Inspect the separate cages and question Silas before choosing what to do with him. | Existing scene presentation | 44 |
| The Hollow Statue (`east:21`) | talk to clara, ask about daniel, search the statue, back away | Both conversations stay open. The Factory lead and the statue search remain available. | Existing scene presentation | 28 |
| The Fighting Ring (`east:29`) | watch a round, bet on a round, enter tournament, back away, scrapper, bruiser, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, bet 10 bolts, bet 25 bolts, leave arena, the hammer | Retain the distinct spectator, wager, registration, tournament and departure choices. | Existing scene presentation | 119 |
| The Forgotten Arena (`east:42`) | watch a round, bet on a round, enter tournament, back away, drifter, ironback, back, pay 50 bolts, cancel, wager 10, wager 50, wager 100, wager 500, custom wager, Continue, All, Cancel, start next match, challenge training device, bet 10 bolts, bet 25 bolts, leave arena, gravekeeper | Retain exhibitions, training-device combat, tournament entry and departure. | Existing scene presentation | 143 |
| Shattered Glass (`east:68`) | open the cabinet, examine the bootprints, move on, view the windshield | Bootprints unlock a windshield art preview. The cabinet action still claims the part. | Existing windshield item artwork | 28 |
| The Buried Freight (`east:2`) | open normal container, open sealed container, open buried container, inspect the stacked containers, back away | Inspect the stack to distinguish the three containers and their relative risks. | Existing scene presentation | 20 |
| The Grinder Crew (`east:20`) | buy scrap for 6 bolts, sell scrap for 3 bolts, help the crew, sabotage the crusher, ask rivet about the crusher, recycle old gear, back away, return to crew, back | Rivet explains scrap prices and the jam before the player trades or helps. | Existing scene presentation | 36 |
| Overturned Maintenance Cart (`east:70`) | strip the battery leads, search the tool tray, inspect the battery cradle, move on | Inspect the cradle and preview the battery when appropriate. Previewing claims nothing. | Existing battery item artwork | 16 |
| The Spring Trap (`east:71`) | inspect the warning, disarm the mechanism, force the lid, leave untouched, move on | Inspection distinguishes the disarm opportunity from the risk of forcing the spring. | Existing scene presentation | 20 |
| The Glass Field (`east:1`) | cross carefully, take the safe detour, clear a path with tool, observe the glass field, back away | Observe the broken glass before choosing to clear, cross or detour. | Existing scene presentation | 20 |
| The Furnace Pit (`east:7`) | shut down furnace, hook glowing metal, search maintenance locker, inspect the fuel valve, back away | Inspect how the valve feeds the furnace. Shutdown and both salvage actions remain separate. | Existing scene presentation | 36 |
| Toxic Cargo (`east:73`) | reach for the service pouch, circle upwind, observe the leak, move on | Observe the plume and the dry approach before reaching for the pouch. | Existing scene presentation | 16 |
| Payment Required (`early:153`) | pay five bolts, fight, read the payment display, leave | Read the five-Bolt demand before paying, fighting or leaving. | Existing scene presentation | 16 |
| Industrial Spiders (`early:154`) | avoid the web, fight, observe the web, leave | Observe the web and road edge. Bypassing now describes giving the nest room. | Existing scene presentation | 16 |
| Chemical Burners (`early:155`) | wait for the fumes to clear, fight, observe the smoke, leave | Observe the smoke first. Waiting now describes when and how the road clears. | Existing scene presentation | 16 |
| Junkyard Hermit (`early:156`) | offer scrap, fight, ask the hermit about passage, leave | Ask the hermit what passage costs. Payment and withdrawal remain explicit. | Existing scene presentation | 16 |
| Factory Enforcers (`early:157`) | show empty hands, fight, ask about the loading gate, leave | Ask about the loading gate before lowering your guard, fighting or leaving. | Existing scene presentation | 16 |
| Scrap Torchers (`early:158`) | take cover and pass, fight, observe the torch crew, leave | Observe the crew and the concrete barrier. The bypass explains how you pass. | Existing scene presentation | 16 |
| Fuel Thieves (`early:159`) | take the fuel, fight, observe the tanker, leave | Observe the tanker before choosing an action that provokes the thieves. | Existing scene presentation | 16 |
| The Empty Assembly Line (`early:181`) | inspect the machinery, stop and salvage, follow the chute, leave | Inspection explains the off switch and the hazard under the recycling chute. | Existing scene presentation | 16 |
| The Last Fax Machine (`early:182`) | investigate human resources, salvage hr packing cloth, reply to the fax, salvage the machine, leave | Inspect the HR paperwork without taking the cloth. A separate salvage choice retains the original award. | Existing scene presentation | 20 |
| Employee Entrance Only (`early:183`) | search for a badge, force the entrance, tamper with the reader, inspect the card reader, leave, use the found badge | Inspect the reader before seeking a badge, spending Wire or forcing the latch. | Existing scene presentation | 44 |
| The Battery Room (`early:184`) | cross the flooded floor, find the emergency shutoff, salvage battery equipment, observe the flooded bay, leave | Observe the flooded room from dry ground before approaching the disconnect. | Existing scene presentation | 20 |
| The Training Video (`early:185`) | watch the video, search the room, salvage the projector, read the projector label, leave | Read the tape label before watching, searching the room or salvaging the projector. | Existing scene presentation | 20 |
| Live Wires (`early:186`) | cross the cables, disconnect the power source, search the truck safely, observe the cables, leave | Observe the live cable and available disconnect before crossing. | Existing scene presentation | 20 |
| The Collapsing Catwalk (`early:187`) | cross the catwalk, inspect the supports, stabilize with wire, bypass the damaged section, leave, view the wire brace | Support inspection unlocks a Wire preview. Closing it retains the scene, and bracing still consumes one Wire. | Existing Wire item artwork | 56 |
| The Parts Truck (`early:188`) | force the cargo doors, search the drivers cab, stabilize the vehicle, inspect the leaning truck, leave | Inspect how the truck leans before checking the cab or securing it. The native battery claim remains. | Existing scene presentation | 32 |
| The Sleeping Robot (`early:189`) | salvage the robot, inspect maintenance records, reactivate the robot, leave | Maintenance records distinguish isolating a sleeping robot from deliberate reactivation. | Existing scene presentation | 16 |
| The Tool Crib (`early:190`) | force the cage, search for the supervisor code, bypass the inventory terminal, inspect the tool cage, leave, enter the supervisor code | Inspect the code lock before searching the desk, spending Wire or forcing the latch. | Existing scene presentation | 44 |
| The Salvage Yard Ledger (`early:191`) | investigate the records, open the jammed side door, steal the payment stash, destroy the ledger, listen at the side door, leave, search for survivors | Listen at the door without opening it. The renamed opening action preserves the scavenger rescue and original award. | Existing scene presentation | 24 |
| The Trapped Worker (`early:192`) | lift the machinery, repair the hydraulic lift, rob gideon, question gideon, inspect the hydraulic lift, leave | Inspect the lift to learn the Wire and Scrap Metal requirements before attempting rescue. | Existing scene presentation | 29 |
| The Water Shipment (`early:193`) | support the settlement group, support the scavengers, negotiate a compromise, steal water, read the tanker manifest, leave | Read the manifest before choosing a side, negotiating or stealing the water. | Existing scene presentation | 24 |
| The Factory Whistle (`early:194`) | investigate the signal, approach the warning cabinet, question the fleeing scavengers, hide and observe, salvage warning equipment, leave | Investigate from cover, then choose whether to approach. Moving toward the cabinet directly still triggers the native fight. | Existing scene presentation | 24 |
| The Last Paycheck (`early:195`) | help the former worker, claim the money, negotiate a fair division, investigate payroll records, leave | Payroll records distinguish the net pay from the gross and leave the choice to negotiate or claim it. | Existing scene presentation | 20 |
| The Midnight Shift (`early:196`) | investigate the workers, disable the control equipment, fight the security system, salvage the loading area, leave | Inspection clarifies the Wire requirement and the alternative of engaging the security system. | Existing scene presentation | 20 |
| Chemical Runoff (`early:197`) | cross the contaminated ground, take the maintenance ledge, close the leaking valve, inspect the runoff, leave, search for a safer route | Inspect the runoff before crossing or shutting the valve. Taking the ledge remains a deliberate route and retains the Wire reward. | Existing scene presentation | 20 |
| Autonomous Security Hounds (`early:198`) | fight the hounds, attempt to disable them, attempt to flee | Observe the security hounds before deciding whether to disable them, flee or fight. | Existing scene presentation | 12 |

## Outstanding concerns

The Industrial matrix and desktop/mobile browser passes identified no outstanding release blockers.

Reproduce the Industrial verification matrix from the repository root:

```sh
INDUSTRIAL_REGIONAL_ONLY=1 INDUSTRIAL_MENU_LIMIT=50 INDUSTRIAL_DEPTH=6 INDUSTRIAL_OUT=/tmp/route127-industrial-audit node route127/devtest/tests/industrial-gameplay-stress.cjs
node route127/devtest/tests/industrial-guidance-scope.cjs
```
