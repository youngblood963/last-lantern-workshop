# Route 127 Side Quest Audit — 2026-11-30

## Scope and summary

DEVTEST and PLAYTEST source were audited together. The inventory below counts the 15 R5 journal tracks, 3 R11 tracks, and 10 additional quest/delivery/rescue chains implemented outside those arrays. Blueprint unlocks and wanderer recruitment outcomes were inspected as quest rewards/unlocks rather than counted as separate quest chains.

| Measure | Result |
|---|---:|
| Quest chains identified | 28 |
| Quest chains audited in source | 28 |
| Functioning without a confirmed defect | 26 |
| Requiring repairs | 2 |
| Successfully repaired | 2 |
| Confirmed quest defects unresolved | 0 |

“Audited” here means source/state-flow inspection of discovery, gates, item checks, rewards, completion, journal ownership, and persistence hooks, supplemented by the targeted regressions listed below. It does not mean a manual end-to-end playthrough of all 28 chains. A pre-existing non-quest R11 integrity failure is recorded separately.

## Relay Station repair

Both environments now render each actual component independently. Before its corresponding Relay subsystem is examined, its destination is `???`; examining the console, antenna, cables, or monitor reveals only the matching destination. Acquired components show `Status: Acquired`; when the Relay is restored, all four show `Status: Installed`. While any destination remains unknown, the journal gives the non-spoiling instruction to examine the damaged Relay components.

The same `relayInspected` subsystem flags drive the clue state, the Johnny dialogue gate, and road pickup availability. Existing `relayPartsRevealed` saves remain compatible, as do saves that already have an acquired part. Existing part acquisition and installation requirements are unchanged. The Relay patch also saves after Johnny's turn-in path.

## Individual quest results

| Quest | Region / settlement | Result | Findings / repair | Verification |
|---|---|---|---|---|
| Rescue Eli Mercer | County Offices / Central | Pass | Existing rescue and recruitment state retained. | Source audit |
| Find Daniel Bennett | Solace / Central | Pass | Existing discovery and turn-in path retained. | Source audit |
| Head to Solace | Central | Pass | Main progression milestone remains separate from side-quest completion. | Source audit |
| Restore the Relay | Solace / Route 127 / Factory | Repaired | Journal disclosed all four destinations early; Johnny required an incompatible global reveal; repaired per-part discovery and dialogue gates in both builds. | Relay discovery regression; WO66 recovery regression |
| The Old Badge (Tim’s Badge) | Solace | Repaired | Reward handler already existed, but the later Solace menu override omitted the return option. Added the option when Tim’s quest is ready and the badge is held. | One-time reward/item removal regression; Solace menu regression |
| One Good Belt (Murphy’s Belt) | Solace | Pass | Existing item and quest-state checks retained. | Source audit |
| Last Call | Solace | Pass | Existing dialogue and objective progression retained. | Source audit |
| A Deal Gone Bad (Johnny’s Ledger) | Solace | Pass | Existing ledger item/quest path retained. | Source audit |
| The Missing Deposit (Ami’s Satchel) | Solace | Pass | Existing item and completion path retained. | Source audit |
| The Last Patient (Wayne’s Medical) | Solace | Pass | Existing medical quest progression retained. | Source audit |
| Abandoned House | Central | Pass | Existing quest and return progression retained. | Source audit |
| Trouble at the Old House | Central | Pass | Existing bounty state and reward path retained. | Source audit |
| Terrible Billy | Solace / Central | Pass | Existing bounty state and reward path retained. | Source audit |
| Unpaid Tab | Solace | Pass | Existing quest state and dialogue path retained. | Source audit |
| A Familiar Face | Solace | Pass | Existing discovery and dialogue progression retained. | Source audit |
| The Last Shipment | Causeway / Seaport | Pass | Existing shipment search, reporting and rewards retained. | Source audit; Seaport menu regression |
| House Rules (Missing Gambler) | Seaport approach | Pass | Existing discovery, item/reporting and reward gates retained. | Source audit; Seaport menu regression |
| Keeping the Lights On (Last Call) | Seaport | Pass | Existing module purchase/install and completion path retained. | Source audit; Seaport menu regression |
| Neither Rain Nor Ruin | Solace / Seaport | Pass | Three sealed-mail delivery flags and Seaport liberation prerequisite retained. | Source audit |
| Postal Delivery | Solace Post Office / regional | Pass | Repeatable job destination/status and handoff reward path retained. | Source audit |
| Station Nine | Western region | Pass | Repair materials and Signal Hunters state retained; location stays discovery-gated. | Source audit |
| Murphy’s Ride (Corvette) | Central / regional | Pass | Level gate and exact restoration-material checks retained. | Source audit |
| Ash Procession / Cemetery Restoration | Cemetery / Central | Pass | Evidence, resolution, survivor/reunion, and restoration flags retained. | Source audit |
| Locked Freezer / Lisa Stevens Rescue | Factory region | Pass | Duplicate ambush guard and legacy-save migration retained. | Freezer/Lisa regression |
| Salt Miners Rescue | Solace / Central | Pass | Marlow Vance rescue and associated trade/recipe access retained. | Source audit |
| Rescue Caleb Reed | County Offices / Seaport | Pass | Rescue and freed-wanderer progression retained. | Source audit |
| Caleb’s Recurring Deliveries | Seaport Docks | Pass | Daily turn-in quantities and recurring reward state retained. | Source audit |
| Rescue Harlan | County Offices / East | Pass | Existing rescue and recruitment state retained. | Source audit |

### Other quest-linked unlocks reviewed

The blueprint/modification reward paths were inspected for preserving their existing unlock targets: Station Nine, Powder Monkey, Road Eater, Bus Driver, Chair Man, Factory Whistle, Murphy, and Daniel. Wanderer rescue/recruitment and the Motel Mail Room unlock were also checked as downstream outcomes; the Mail Room continues to unlock from the completed courier service state. These are not separate journal quest records in the current source.

## Related economy follow-up

The old R10 fixture’s 31-Bolt Grinder’s Cutter expectation did not match the current Factory boss resale policy. Factory boss weapons are valued at 8% of their dynamic `Economy.value`; Grinder’s Cutter has a current value of 1,275 Bolts and therefore sells for 102. The resale compatibility list now derives its current reward names from the Factory loot table, so all existing boss drops use the same policy. Equipped items remain protected. A targeted regression covers all 15 current/alternate Factory reward names.

## Verification runs

Passed:

- `node route127/devtest/tests/quest_discovery_integrity.cjs`
- `node route127/devtest/tests/wo66_relay_recovery.cjs`
- `node route127/devtest/tests/wo39_solace.cjs`
- `node route127/devtest/tests/wo40_seaport.cjs`
- `node route127/devtest/tests/freezer-lisa-visits.cjs`
- `node route127/devtest/tests/factory_boss_weapon_resale.cjs`
- `git diff --check`
- JavaScript syntax checks on changed scripts

The Grinder’s Cutter fixture expectation now follows the current 8% reward policy, and the focused Factory resale regression passes. The broader legacy `r11_integrity.cjs` still has a stale R10 expectation for Balanced Hunting Knife (current 78, fixture 31); that remaining failure is unrelated to these repairs.

Save/reload compatibility was inspected through persisted player flags and legacy migration/recovery tests. The focused new Relay test directly checks independent discovery, locked/unlocked Johnny handoff, acquired/installed display, and duplicate reward prevention. There was no full manual playthrough of all side quests.

## Deployment

Deployment completed to both DEVTEST and public PLAYTEST. The gameplay repair commit is `f3ed33883ca72bdd35b4fe1e0946cd9c17003a42` (`Repair quest discovery and badge turn-in flows`). GitHub Pages run `46437426226` completed successfully, including the deploy job.

Live asset checks confirmed the `quest-discovery-20261130` cache version on both `/route127/devtest/` and `/route127/playtest/` for the app, journal, Relay patch, and Johnny dialogue files. DEVTEST and PLAYTEST keep their existing environment guards and separate save namespaces. No save reset or storage migration was included.
