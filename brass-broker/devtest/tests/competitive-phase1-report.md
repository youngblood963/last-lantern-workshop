# Competitive Merchant Expansion — Phase 1 buyer-flow calibration

Base: deployed traffic experiment ab54963d2027a968d792f6ced328d6e4aa06d50c. Only production gameplay change: buyer-intent weighting now references the six-shelf Rusty display capacity (bounded 2–6/9); identical displayed count receives identical odds in both shops. Gilded retains 12 display and 24 storage slots. No price, rent, appraisal, rarity, negotiation, visitor schedule, save format or art changes. Existing saved quotes and active days are preserved.

| Displayed items | Old Rusty | Old Gilded | Revised Rusty/Gilded |
|---:|---:|---:|---:|
| 0 | 2/9 | 2/9 | 2/9 |
| 1 | 3/9 | 3/9 | 3/9 |
| 2 | 3/9 | 3/9 | 3/9 |
| 3 | 4/9 | 3/9 | 4/9 |
| 4 | 4/9 | 3/9 | 4/9 |
| 5 | 5/9 | 4/9 | 5/9 |
| 6 | 6/9 | 4/9 | 6/9 |

300 paired-seed campaigns per strategy/shop/version, 30 days, no auction participation; fixed-shop Rusty starts £200, Gilded £500/level five; all completed days including before insolvency, not only successful runs. Previous experiment baseline results used for same exact base commit and seed range 52001–52300. Revised run 2,400 campaigns, comparison 4,800. Profit is realized margin less rent/paid appraisals, not cash.

| Shop | Policy | Mean operating net before → after | Median before → after | Purchases/day before → after | Sales/day before → after | Closing by day 30 before → after |
|---|---|---:|---:|---:|---:|---:|
| Rusty | casual | £98.1 → £98.1 | £74 → £74 | 5 → 5 | 4.9 → 4.9 | 0% → 0% |
| Rusty | beginner | £144.7 → £144.7 | £116 → £116 | 5.6 → 5.6 | 5.5 → 5.5 | 0% → 0% |
| Rusty | cautious | £227.8 → £227.8 | £190 → £190 | 5.7 → 5.7 | 5.6 → 5.6 | 0% → 0% |
| Rusty | careless | £24 → £24 | £11 → £11 | 6.6 → 6.6 | 6.4 → 6.4 | 18.7% → 18.7% |
| Gilded | casual | £68.6 → £88.6 | £36 → £54 | 4.3 → 4.7 | 3.9 → 4.4 | 27.7% → 28.3% |
| Gilded | beginner | £181.9 → £183.1 | £135 → £136 | 5.6 → 5.6 | 5.1 → 5.2 | 13.7% → 17% |
| Gilded | cautious | £327 → £328.3 | £261 → £262 | 5.9 → 5.8 | 5.4 → 5.4 | 0% → 0.3% |
| Gilded | careless | £-18.6 → £-18.8 | £-28 → £-26 | 5.6 → 5.8 | 4.6 → 4.9 | 100% → 99.7% |

Both shops average 14.5 visits; rent £15 and £45 unchanged. Casual perfect-target calibration remains open: Rusty £98.10 exceeds £45–£60 target, Gilded £88.60 is £1.40 below £90–£130 target. Gilded negative days declined 30.0% → 23.2%, but casual closure fraction increased slightly 27.7% → 28.3%; no claim of uniformly improved survival. Stock at close declined for careful Gilded strategies, so monitor replenishment and cash reserve. This is preferable to forcibly reducing Rusty earnings or inflating Gilded price values before functional upgrades/player playtesting. Cautious play still substantially outperforms careless. No human engagement claim.

Local full non-binary regression suite: 51 PASS groups (existing art file assertion excluded only locally because binary checkout unavailable). Valuation regression completed with independent offers, prior replica behavior, UID/appraisal invariants; new arrival probability test compares direct counts and 2,500 sampled arrivals per stock level per shop. Full repository CI required before deployment; Actual playtest and a simulation with meaningful higher-value estate bids remain follow-up.

## Secondary auction-window comparison — Gilded Gear

100 paired campaigns per strategy/version, seeds 63001–63100, 30 days, existing bounded £35 bid policy. The cautious/casual/beginner policies attend when eligible but cannot make meaningful high-value estate bids at this low cap. This validates invitation/skip integration rather than auction win profitability.

| Strategy | Daily net before → after | D30 closures before → after | Day 5 attendance before → after |
|---|---:|---:|---:|
| casual | £67.5 → £83.7 | 28% → 27% | 87% → 89% |
| beginner | £173.5 → £184.4 | 18% → 19% | 80% → 84% |
| cautious | £326.6 → £326.1 | 0% → 0% | 100% → 99% |
| careless | £-21.2 → £-28.4 | 100% → 100% | 0% → 0% |
