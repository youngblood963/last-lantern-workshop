# Route 127 test suite investigation

Baseline `80e61e4`, the deployed revision containing the December 7 Route 127 repairs and the subsequent studio release.

| Suite | First failure | Cause and correction |
|---|---|---|
| Road Balance | `TypeError` reading `constSpec.action` while settling **The Salt Miners** | The test treated the combat category as proof of a static combat spec. The Salt Miners start combat through their scenario resolver in response to **Fight the Saltmaster**. The old test also drove retired travel legs, expected empty encounters and asserted superseded weights. The revised suite samples the graph selector across four routes in each direction, checks the live 40/20/20/12/8 weights and candidate eligibility, and opens the Salt Miners fight using its authored action. It tests movement charges, free reversal, the zero-turn lock, recruitment counting, and saved encounter redraw using the current graph. |
| Central Command | Road-sign placement crashed at `board.style` because the mock did not implement `firstElementChild`. | The missing DOM APIs prevented the suite from reaching the Scrap Duel assertions. Once the harness could render the road sign, the suite reached an obsolete message expectation. It now expects **No Bolts were spent.** and checks the unchanged balance, cleared stake, idle wager state, and usable exit. The processing lock, duplicate-click guard, and recovery after a rejected command remain covered. |
| Sprite | Combat layout ownership crashed at `node.matches()` because the mock did not implement it. | The same fixture also lacked element ancestry, attribute checks, and visibility APIs used by the current combat renderer. Once those methods were available, the suite exposed an obsolete assumption that the bat approach would have zero layout-managed sprites. It now records and compares the existing approach composition before and after importing a combat-only edit. The four bats, edit application, flip, defeat handling, and existing scenario art assertions remain covered. |

## Verification

- Road Balance, Central Command in DEVTEST and PLAYTEST, and the Sprite suite passed. The December 7 playthrough, WO66 combat and regions, northern routing, and coastal routing regressions also passed.
- Chromium checks on the deployed DEVTEST and PLAYTEST entries used isolated, unsigned sessions with writes blocked. Both builds displayed the command lock, rejected duplicate commands, cleared a pending Scrap Duel stake when its runtime was unavailable, entered the Sentry's independent encounter, decoded the actual Sentry artwork, and reported the current road weights.
- The separate regional stress regression still reports an extra **Back to Encounter** option in the Iron Pit lobby. The old source reproduces it. This investigation did not change Iron Pit behavior.

Changes are limited to tests, their shared fixture, and this report.
