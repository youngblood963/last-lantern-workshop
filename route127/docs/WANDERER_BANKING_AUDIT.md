# Route 127 wanderer and banking audit

Audited against the merged PvP settlement implementation at `f43841a` (#228). Five staffing roles use four aptitudes. The staffing fixture checked 50 initially available identities, five conditional rescue identities, and two independent settlement rosters.

| Role | Intended ability | Previous status | Repair | Verification |
|---|---|---|---|---|
| Medic | Treatment starts at the greater of 5 HP or 2% of max HP rounded up per Bolt. Each Medicine rank above 1 increases that rate by 5% and reduces the 18-Bolt bandage quote by 2 Bolts. | Wired to Clinic service and inventory transactions. | None. | Source trace through payment, healing, and assignment gates. |
| Trader | Each Trading rank above 1 reduces general-store prices by 2% and adds 2% to eligible resale, subject to existing price floors and rounding. Old World treasures keep their established resale prices. | Wired to quotes and transactions. | None. | Source trace through buy and sell paths, with shared staffing and persistence regression coverage. |
| Armorer | Each Trading rank above 1 cuts equipment purchase prices by 2%, using each settlement’s existing base prices. | Active in both settlements. | None. | Tested location-specific quotes, actual Bolt deduction, removal, and rejection of a wrong-settlement assignment. |
| Mechanic | Each Mechanics rank above 1 reduces staffed workshop time by 2%. The duration rounds up. Recipe gates, ingredients, fees, success chances, and modification rules follow the existing workshop rules. | Active for real crafting timers. | None. | Tested a five-item batch deadline, workshop gates, material handling for covered recipes, and the standard Murphy duration. |
| Banker | Interest on up to 5,000 Bolts of deposited principal. The rate changes at the next UTC boundary. | Local interest was active. An accepted cloud save could skip a rate change if the bank ledger had not advanced to the current UTC day. | Expire elapsed periods at the recorded rates, then record the new rate in the same accepted cloud save transaction. Add base and bonus payment breakdowns. | Tested five staffing rates, removal and reassignment, offline accrual, rounding, retries, and stale cloud saves. Hosted cloud verification remains pending. |

## Interest

| Banking aptitude | Base | Bonus | Total per day |
|---|---:|---:|---:|
| No active Banker or 1 | 1% | 0 percentage points | 1% |
| 2 | 1% | 0.5 percentage points | 1.5% |
| 3 | 1% | 1 percentage point | 2% |
| 4 | 1% | 1.5 percentage points | 2.5% |
| 5 | 1% | 2 percentage points | 3% |

A deposit first becomes eligible at the next UTC midnight. The award for that period is paid at its end. Whole-Bolt payments round down individually and offline periods settle on the next ledger operation. Carried Bolts and previously earned interest are outside the earning basis. Withdrawals use earned interest first and reduce the eligible basis if they draw down principal. A deposit cannot replenish the current period’s basis. The cloud patch uses the existing protected ledger and receipt rules and requires no additional schema migration.

## Assignment and progression

Hiring costs and rescue or settlement unlocks remain defined by the existing recruitment system. Assignment enables the role’s services and bonuses on the applicable settlement roster. Removal retains the hire, and assigning the worker again restores their role-based benefit. The staffing regression exercises confirmation, duplicate hire prevention, removal, and saved rosters and ratings.

The level scaling table distributes aptitude stars according to each wanderer’s ranked strengths and caps its scaling at level 20. The table was exercised at levels 1 through 21 in both runtime versions. A 5-star Banker requires Banking to be one of the wanderer’s two strongest skills at the top tier. The repository stores authored and saved profile levels. No ordinary gameplay XP awards or promoted-level thresholds for recruited staff were established in the reviewed implementation. Guard, Cook, and Scavenger encounter occupations have their own roadside behavior and stock rules. No separate assignable jobs or settlement bonuses were established for those occupations. Any additional growth or occupation benefits need the original design.

## Verification and release

- All 29 backend tests passed on isolated SQLite fixtures, including PvP wallet and settlement cases, offline interest, concurrent reads, withdrawal retries, and stale-save rejection.
- DEVTEST and PLAYTEST staffing, crafting integrity, and save round-trip fixtures passed.
- Updated the Survivor’s Guide in both builds to explain staffing, aptitudes, and banking. Repaired an existing PLAYTEST inline-script syntax error that blocked the runtime test harness.
- Desktop and mobile smoke tests remain pending because the local Chromium binary is missing. Hosted isolated D1 banking and post-deployment checks also remain pending. No live deployment was verified in either environment.
