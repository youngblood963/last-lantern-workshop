# Neon in the Snow — The Gauntlet

**Release verdict — ADDITIONAL CORRECTIVE WORK REQUIRED**

One isolated, fresh completionist campaign reached the Day 30 assessment with **1,345 RP, 0 residents, and $0.04**. The community peaked at 17. The budget supported early exploration and four major projects. After construction and recruitment drew down cash, the campaign ran out of food and lost nine residents on Day 12 and eight on Day 13. The final five days had no productive actions under this campaign's priorities and budget. **A separate recovery run from the same Day 10 save retained all 17 residents and reached $3,757.02 by Day 17** using ordinary survivor scavenging and pawn sales. The observed collapse was recoverable if the player used these systems in time.

The recovery build was [`2b67b5d`](https://github.com/youngblood963/last-lantern-workshop/commit/2b67b5deb0d514ade8b84d4949a9a6e61e88927d). The corrective build is [`809b534`](https://github.com/youngblood963/last-lantern-workshop/commit/809b53485191db083f16964d9bde07e9d628efab) on [draft PR #336](https://github.com/youngblood963/last-lantern-workshop/pull/336). The changes repair interface defects and leave the benchmark's game calculations intact. The baseline passed 113 of 113 repository tests. The corrective build passed 114 of 114 locally. The live build was used for the Chromium introduction and Day 1 refresh. It recovered $1,000 from the ATM, entered 1986 and began Day 1 at 8:00 AM. Reload preserved that state.

## Day 30 benchmark

| Metric | Result |
| --- | --- |
| RP | 1,345 total · 44.83/day average · 245 on Day 6 |
| Maximum legitimate finite RP / completion share | Undetermined |
| Survivors | 0 starting · 17 recruited · 17 peak · 17 departed · 0 final |
| Offers | 26 recruiting groups offered through 1,300 RP, including two families |
| Days with unmet needs | 6 (6, 7, 10–13) |
| Cash | $1,000.00 ATM + $1,130.00 sales − $2,321.94 spent = $0.04 |
| Food / required | 0 / 0 · 0 produced daily |
| Water / required | 144 / 0 after daily processing · 5 produced daily |
| Bedding / required | 17 / 0 |
| Warmth / required | 17 / 0 |
| Happiness / required | 1 effective on Day 30 / 0 |
| Hygiene / required | 5 / 0 daily capacity |
| Security / required | 37 / 0 permanent capacity |
| Power / required | 0 / 7 circuits |
| Fuel / salvage / Community Chest | 0 Fuel · 0 salvage units · empty Chest |
| Numbered stores | 40 of 40 visited · 0 fully cleaned · 0 repaired or restored |
| Other commercial venues | 11 of 11 visited · 1 fully cleaned · 0 repaired or restored |
| Common and infrastructure locations | 19 eligible · 18 visited · 7 functionally restored |
| Facility repurposes | 1 of 9 · Security Checkpoint |
| Major projects | 4 of 13 · Mall Accessibility, Central Generator, Fountain, Security Checkpoint |
| Restoration completion | 7 / 70 eligible locations (10%) · 63 remaining |
| Remaining major objectives | HVAC, Tent City, Greenhouse, Workshop, Kitchen, Cinema, Arcade operations, Showers, Laundry |
| Restored store art | 10 dedicated repaired interiors + Pixel Planet with its cleared scene and finish layers · 29 cleaned-view fallbacks |
| Self-sufficiency | Failed at 17 residents · Day 30 has no retained population to sustain |

## Daily progression

Food and Water below are end-of-day stored amounts. Population is after departures. The shortfall column reflects the population assessed before departures. The checkpoint records also contain each day's raw availability, permanent capacity, work, transactions, assessed consumption, production, named arrivals and departures, elapsed time and state.

| Day | Total RP | RP earned | Residents | Joined | Lost | Cash | Food | Water | Fuel | Unmet needs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 45 | 45 | 0 | 0 | 0 | $840.02 | 11 | 10 | 5 | — |
| 2 | 85 | 40 | 0 | 0 | 0 | $1,353.02 | 11 | 10 | 5 | — |
| 3 | 150 | 65 | 1 | 1 | 0 | $1,664.02 | 10 | 9 | 5 | — |
| 4 | 185 | 35 | 4 | 3 | 0 | $1,560.02 | 6 | 5 | 5 | — |
| 5 | 350 | 165 | 8 | 4 | 0 | $1,376.02 | 8 | 17 | 5 | — |
| 6 | 595 | 245 | 13 | 5 | 0 | $390.02 | 15 | 29 | 4 | happiness 2 |
| 7 | 640 | 45 | 14 | 1 | 0 | $429.02 | 23 | 46 | 3 | happiness 11 |
| 8 | 705 | 65 | 16 | 2 | 0 | $259.02 | 17 | 60 | 2 | — |
| 9 | 850 | 145 | 17 | 1 | 0 | $10.02 | 25 | 73 | 1 | — |
| 10 | 880 | 30 | 17 | 0 | 0 | $4.02 | 8 | 86 | 0 | happiness 17, hygiene 3 |
| 11 | 925 | 45 | 17 | 0 | 0 | $4.02 | 0 | 74 | 0 | food 9, happiness 17, hygiene 12 |
| 12 | 955 | 30 | 8 | 0 | 9 | $4.02 | 0 | 62 | 0 | food 17, happiness 17, hygiene 12 |
| 13 | 985 | 30 | 0 | 0 | 8 | $4.02 | 0 | 59 | 0 | food 8, happiness 8, hygiene 3 |
| 14 | 1015 | 30 | 0 | 0 | 0 | $2.03 | 0 | 64 | 0 | — |
| 15 | 1045 | 30 | 0 | 0 | 0 | $2.03 | 0 | 69 | 0 | — |
| 16 | 1075 | 30 | 0 | 0 | 0 | $2.03 | 0 | 74 | 0 | — |
| 17 | 1105 | 30 | 0 | 0 | 0 | $2.03 | 0 | 79 | 0 | — |
| 18 | 1135 | 30 | 0 | 0 | 0 | $0.04 | 0 | 84 | 0 | — |
| 19 | 1165 | 30 | 0 | 0 | 0 | $0.04 | 0 | 89 | 0 | — |
| 20 | 1195 | 30 | 0 | 0 | 0 | $0.04 | 0 | 94 | 0 | — |
| 21 | 1225 | 30 | 0 | 0 | 0 | $0.04 | 0 | 99 | 0 | — |
| 22 | 1255 | 30 | 0 | 0 | 0 | $0.04 | 0 | 104 | 0 | — |
| 23 | 1285 | 30 | 0 | 0 | 0 | $0.04 | 0 | 109 | 0 | — |
| 24 | 1315 | 30 | 0 | 0 | 0 | $0.04 | 0 | 114 | 0 | — |
| 25 | 1345 | 30 | 0 | 0 | 0 | $0.04 | 0 | 119 | 0 | — |
| 26 | 1345 | 0 | 0 | 0 | 0 | $0.04 | 0 | 124 | 0 | — |
| 27 | 1345 | 0 | 0 | 0 | 0 | $0.04 | 0 | 129 | 0 | — |
| 28 | 1345 | 0 | 0 | 0 | 0 | $0.04 | 0 | 134 | 0 | — |
| 29 | 1345 | 0 | 0 | 0 | 0 | $0.04 | 0 | 139 | 0 | — |
| 30 | 1345 | 0 | 0 | 0 | 0 | $0.04 | 0 | 144 | 0 | — |

## Scoring and survivor progression

Each 50 RP opens an offer for two days. The implemented roster contains 30 recruiting groups and 32 people, including Lucy and Theo. All offers can be triggered by 1,500 RP in a controlled roster fixture. A 50-resident population would require additional roster entries even with enough RP. The current practical test target should be retaining a group of 15–20 before tuning for a larger roster. The capacity fixture tested the full infrastructure stack separately and produced 50 Food, 64 Water and 50 Hygiene/day, with 7/7 power and 26 Warmth before additional bedding or heaters. Power, heat and fuel dependencies still apply.

Major projects are 100 RP apiece. Four provided 400 RP. Cleaning supplied 720 RP including room completion bonuses and Food Court debris. Electrical supplied 60, bulbs 30, plumbing 30, escalator mechanical work and its repair bonus supplied 40, restroom fixtures supplied 25, entrance doors and windows supplied 30, lock repair supplied 5 and automatic furnishing supplied 5. These categories allocate attached room-completion bonuses to the action that triggered them. Total action deltas reconcile to 1,345 RP.

Implemented one-time awards also cover painting, walls, ceiling, flooring, clearing the room, placing each furnishing type, room restoration and generic facility conversion. Legacy location tasks have distinct keys and rewards. Repeated project completion and the exercised duplicate award paths did not add points. Ordinary renovation and furnishing awards are keyed to prevent re-award. The exact legitimate Day 30 maximum and an exhaustive removal/replacement and legacy action exploit audit remain unverified. There was no observed renewable RP source in this run. The nine remaining major projects represent 900 RP before unfinished room work and furnishings. Clearing debris can continue earning 5 RP per untouched location after the campaign loses its ability to fund deeper repairs. That helped the score climb while functional progress had stalled.

## Economy, time and community resources

- The setup spent **$191.98**. Ordinary trading spent no in-game minutes. Pre-unlock travel and entry took five minutes each. The harness recorded 2,720 minutes of travel and entry, 210 minutes of manual searching and 4,685 minutes of active restoration. Early merchant trips consumed meaningful time. After free movement, hopping through multiple menus and both eras still took many interactions. The harness ended days with time remaining when it judged the next task unaffordable, low priority or beyond its action budget.
- Cash was $1,376.02 after Day 5 and $390.02 after Day 6. Building the generator and Fountain in the same day concentrated $750 in recipe purchases at list price. Day 9 ended with $10.02. Day 11 opened with food stock in single digits and no cash to replace it. Water remained ample from the Fountain while powered and then from one restored restroom. At peak population bedding, warmth and security covered 17. Hygiene and happiness fell short when the one-day cleaning benefits and temporary stock ran out.
- All seven ordinary salvage sites were explored during the early sweep. The campaign relied on pawn sales, bought at list price for most items and prioritized permanent capacity. It did not maintain a regular worker-scavenging income or budget for HVAC and the Greenhouse before recruitment. The outcome demonstrates a plausible cash trap when players overlook work assignments. The controlled recovery below showed the same save could recover before the first departures.
- The code and regression suite cover permanent Basic Tool Kit ownership, duplicate purchase prevention, repair and Workshop reuse, old saves, bulk and haggle behavior, automatic resource application, and separate one-time Loading Docks fuel salvage. In the controlled project checks all recipe items were in merchant stock, required quantities were consumed or reserved as specified, tools stayed owned, and the 13 projects persisted after a save/load.
- The restored first-floor restroom produced 5 Water/day and provided 5 daily Hygiene. Hygiene is daily capacity plus consumables. Happiness includes temporary cleaning bonuses and the hygiene deduction. Confirmed Food shortfall triggered the protected two-consecutive-day loss behavior. Happiness and Hygiene alone do not trigger departures in the implemented rule.
- Central power tested at 7/7 with fuel and 0/7 after the single shared fuel pool ran dry. Refueling restored 7/7 immediately. A controlled fixture with central power disabled, fuel available and a regional generator enabled provided 1/7 regional fallback. The shipping UI has no central on/off control; with a shared empty fuel pool neither central nor regional generators can operate.
- Scavenging Operations was tested outside the benchmark. The supplied regression covers one random salvage item and one Fuel per full elapsed hour, carryover of partial hours, a 14-per-day cap, no setup/overnight generation, and delivery to the single Loading Docks Chest. No hallway shortcut is present. The benchmark Chest stayed empty because Arcade repurposing and worker scavenge were not used. The controlled recovery confirmed multi-day worker deposits and existing Chest collection in ordinary gameplay.

### Recovery from the same Day 10 save

On a separate branch of the campaign save, the driver assigned the existing survivors to salvage and occasional fuel jobs, collected the next morning, sold through the pawnbroker and bought essentials. The first salvage jobs ran through Day 11, when food was still short. The first sales on Day 12 covered purchases before that night's assessment, preventing the departures seen in the benchmark. All 17 residents remained through Day 17. Cash rose from $4.02 to $3,757.02. The test used live random draws, kept the first outcomes and ran no restoration or balance changes. This is strong evidence that recovery depends on discovering worker assignments early enough. It also warrants measuring late-game purchase power when many residents can scavenge concurrently. The community still depended on shopping and on continuing to assign scavenging jobs.

## Major projects

Cost is the list price of the project's own materials. Underlying repairs, fuel, tools already owned and prerequisite construction are separate. The checkpoints contain actual purchases and recipe receipts. Controlled completion checks covered prerequisites, materials and unlock/duplicate/persistence logic. The project evidence includes benefit amounts and whether each item is retained or consumed.

| Project | Campaign day | Recipe at list price | RP | Operating benefit |
| --- | --- | --- | --- | --- |
| mall-accessibility | 5 | $0.00 | 100 | Permanent free movement after both escalators are repaired. |
| central-generator | 6 | $425.00 | 100 | Mall-wide power while fueled; consumes 1 Fuel per day. |
| central-hvac | Pending | $510.00 | 100 | +25 Warmth while central power is operational. |
| grand-fountain | 6 | $325.00 | 100 | +25 Water/day and the existing +2 Happiness while operational. |
| repurpose:entrance | 9 | $140.00 | 100 | +25 permanent Security; purchased baseball bats keep their existing Security. |
| repurpose:rink | Pending | $380.00 | 100 | +25 permanent Bedding; existing tent, sleeping bag and blanket benefits remain. |
| repurpose:supermarket | Pending | $293.00 | 100 | +25 Food/day while central power and heating are operational. |
| repurpose:department | Pending | $310.00 | 100 | Permanent 50% reduction to applicable mall repair and restoration times. |
| repurpose:food | Pending | $1,300.00 | 100 | +25 Food/day and +15 Happiness; five dining sets retain +10 Happiness. |
| repurpose:cinema | Pending | $810.00 | 100 | +25 Happiness while central power and heating are operational. |
| repurpose:arcade | Pending | $430.00 | 100 | Automatically deposits 1 random salvage item and 1 Fuel per elapsed in-game hour. |
| repurpose:restrooms1 | Pending | $490.00 | 100 | +15 Water/day and +20 Hygiene/day when powered and heated; standard +5/+5 remains. |
| repurpose:restrooms2 | Pending | $1,195.00 | 100 | +10 Water/day and +20 Hygiene/day when powered and heated; standard +5/+5 remains. |

## Seven-day maintenance extension

The shipped game stops at Day 30. An isolated copy of the benchmark used the original daily mechanics with the horizon moved to Day 37. No purchases, manual scavenging, construction or refueling took place. Fuel stayed at zero, the Chest stayed empty and cash remained $0.04. Water rose from 144 to 179 via the restored restroom. The zero-population save could not measure maintenance demand or additional resident losses. The roster's 50-person resource projection is a controlled infrastructure result, separate from actual survival.

## Locations, artwork and menus

- The attached location inventory lists all 78 map entries, includes all 40 numbered stores plus 11 other commercial venues, and records the unfinished work and pending recipes for each eligible location. The benchmark never restored a numbered store thoroughly enough to test the fully repaired view through ordinary progress.
- All **380 referenced environmental, intro, repurpose and survivor image files** in the audit decoded successfully. The R2 hash was checked when the asset path supplied one. Twenty-four references resolved via their live site path instead of this manifest. All 32 named survivors have portrait files. The room renderer assigns residents deterministically by day and primarily uses a shared room sprite, with Lucy handled explicitly. Portrait coverage and in-room individuality differ.
- The 29 stores lacking a dedicated repaired interior use their cleaned view when the repairs finish. This is an important visual progression gap. Pixel Planet has its cleared scene and composited paint, ceiling and floor. The lighting system uses CSS fixture overlays. Full visual QA of all powered, painted, renovated and repurposed stage transitions remains open.
- Hardware has 31 early listings, Department 20, Electrical 18 and Home Furnishings 14. Collapsible groups keyed to existing category tags would reduce paging. Keep basic cleaning, tools and replacement electrical goods visible from the start. Test a disclosed advanced-equipment group before using progression locks. Gating parts behind the project that needs them would make that project unobtainable.
- Fully completed rooms generally retire exhausted actions. Ordinary restored stores may retain facility, furnishings and repaint controls. First-time players need a clearer distinction between routine restoration and repurposing, plus the location of the relevant merchant. The accessibility rule is also inconsistent with the earlier approved design. The current regression explicitly expects both escalators alone; the earlier rule also requires the Atrium. The campaign repaired the Atrium before unlocking movement on Day 5, so either prerequisite set would have been satisfied in this run. The conflicting rules need owner resolution.

## Bug and corrective action log

| Severity | Finding | Status |
| --- | --- | --- |
| High | Completed Grand Fountain could throw while rendering and remove every navigation button in the scene. Reproduced in isolated Chromium. | Fixed in PR #336. Powered and unpowered panels and the Central Atrium exit verified. |
| High | The installed Generator sprite was inert, while the Atrium portable unit was labeled Central Generator. The infrastructure panel also referenced an unimported power helper. | Fixed in PR #336. The Loading Docks sprite opens the actual Central Generator panel. |
| Medium | Resources text advertised +2 Water and +2 Hygiene per restored restroom. The mechanics grant +5 each. | Fixed in PR #336. |
| High | The benchmark lost all residents and stalled after early project spending depleted its budget. | Observed outcome. The Day 10 recovery kept all 17 residents. Verify that first-time players can find and use work assignments before changing prices or thresholds. |
| Important visual improvement | 29 numbered stores have no dedicated repaired interior. Shipped assets exercised here decoded. | Visual stage review and artwork prioritization remain. |
| Design decision | Current accessibility regression and earlier Atrium prerequisite conflict. | Current rule preserved pending confirmation. |

## Simulated player experience

These ratings describe the harness policy and Chromium spot checks. They need a human playthrough for subjective validation.

| Experience | Score | Observation |
| --- | --- | --- |
| Introduction | 8/10 | Clear survival sequence, memorable opening and actual time pause. |
| Ease of learning | 6/10 | Basic repairs are legible. Worker scavenge, recipe dependencies and ongoing upkeep are easy to overlook. |
| Exploration | 7/10 | All 40 storefronts invite a first sweep. |
| Shopping | 5/10 | Large lists and repeated portal trips increase interaction cost. |
| Menu accessibility | 5/10 | Stage-specific panels help; shop paging and repeated travel are still cumbersome. |
| Restoration satisfaction | 6/10 | Day 5 accessibility provides a tangible payoff. Most remaining work was surface cleaning. |
| Visual progression | 6/10 | Early restoration and themed projects have distinct art. The cleaned-view fallback limits the reward at 29 stores. |
| Economy balance | 4/10 | The benchmark overlooked a powerful way to earn income. The recovery branch retained all 17 using regular worker assignments. |
| Survivor progression | 5/10 | Progress feels lively on Days 3–9; sufficient production lagged behind recruitment. |
| Scoring satisfaction | 6/10 | 100 RP gives projects weight, but debris kept increasing score after functional progress stopped. |
| Major project rewards | 8/10 | Free movement and power are noticeable. Central HVAC and food production are expensive follow-ons. |
| Pacing | 5/10 | Meaningful progression starts early; the first large milestone lands on Day 5. |
| Repetition and fatigue | 4/10 | Repeated merchant routing early and debris-only work later dominate. |
| Late-game engagement | 3/10 | This trajectory had five consecutive days with no useful actions selected. |
| Overall fun | 6/10 | The premise and first improvements carry the opening. Loss of community progress is a major downbeat. |
| Accomplishment | 5/10 | Major projects matter; the campaign assessment needs context for a high score paired with population loss. |

## Release priorities and limits

1. Review PR #336, then smoke-test the three panels on a deployed build.
2. Use the successful Day 10 recovery to verify that work assignments and Chest collection are discoverable in a human playthrough. Then test progression to the food projects with a maintained 15–20 resident population before proposing balance changes.
3. Resolve the accessibility prerequisite and agree on the supported roster size. Verify the fulfilled endgame with a nonzero population, then decide whether 50 residents is the release target.
4. Prioritize repaired views for the 29 stores and inspect all major visual stages in the browser. Category organization and early project guidance can follow owner review.

The benchmark used unmodified gameplay modules for movement, time, trade, work, project awards, requirements and end-of-day processing. The driver chose legal routes using the mall graph and checked available actions and recipes; it did not inject resources or adjust randomness in the recorded campaign. The initial harness attempt stopped on a Day 5 assertion comparing JSON-omitted undefined fields. It was restarted after fixing the assertion, before a benchmark checkpoint was accepted. Benchmark results are one spending policy, with no concurrent survivor work assignments and limited short-run recovery choices. That limits claims about the economy ceiling, perfect completion and an optimal survivor target.

Day 1 and six five-day checkpoints passed save/load round trips. The Day 1 live refresh also passed. Controlled regression fixtures covered rules not naturally reached. The campaign did not click every menu, verify all active scenery combinations, establish a finite maximum legitimate score or fully test a 50-resident endgame. No owner save was used. No release merge or deployment occurred.

## Evidence

- [Day 5 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-05.json)
- [Day 10 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-10.json)
- [Day 15 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-15.json)
- [Day 20 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-20.json)
- [Day 25 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-25.json)
- [Day 30 checkpoint](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/day-30.json)
- [Day 10 recovery experiment](https://github.com/youngblood963/last-lantern-workshop/blob/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08/recovery.json)
- [QA evidence and harness](https://github.com/youngblood963/last-lantern-workshop/tree/qa/neon-gauntlet-2026-12-08/qa/neon-gauntlet-2026-12-08)
