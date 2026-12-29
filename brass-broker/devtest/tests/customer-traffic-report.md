# Customer traffic experiment — DEVTEST

Baseline: approved valuation PR #484 (be913209a71c96ab7f2d9b53d25d604c4cc511ce), merged as bfd648fb8c981aea4c2faf9db6f841b046962a47. The experiment changes schedule only. No prices, fees, rarity weights, rent, artwork, or trade rules are modified.

Each day is preplanned with 30/35/40/45-minute slots, conditioned on exactly filling 540 minutes; 12–18 visits are possible. The roster permits repeats, never consecutive including across the day boundary. Buyer odds remain 2–6 out of 9, not out of the new daily capacity. Mid-day legacy saves finish the exact old schedule, then adopt the new schedule on the next day. No real-time pressure.

## Paired-seed 30-day fixed-shop comparison

300 campaigns per policy per shop per version (4,800 campaigns total), seeds 52001–52300. Rusty starts £200 / level 1; Gilded £500 / level 5, empty inventory, equal conditions across versions. Relocation deferred in Rusty, auctions explicitly declined; the actual engine and visible-information policy decisions are used. Means include all completed days before failure, not only survivors. Net is realized margin less paid appraisal and rent; this is not cash on hand. Independent scheduling consumes random draws differently despite paired seeds. Results do not establish human engagement.

| Shop | Strategy | Purchases/day before → after | Sales/day before → after | Net mean before → after | Net median before → after | Negative days before → after | Shuttered by D30 before → after |
|---|---|---:|---:|---:|---:|---:|---:|
| rusty-cog | casual | 3.1 → 5 | 3 → 4.9 | £52.9 → £98.1 | £33 → £74 | 17.2% → 5.2% | 0% → 0% |
| rusty-cog | beginner | 3.5 → 5.6 | 3.4 → 5.5 | £81.4 → £144.7 | £56 → £116 | 8.4% → 1.6% | 0.3% → 0% |
| rusty-cog | cautious | 3.5 → 5.7 | 3.4 → 5.6 | £132.9 → £227.8 | £101 → £190 | 3.4% → 0.4% | 0% → 0% |
| rusty-cog | careless | 4 → 6.6 | 3.8 → 6.4 | £8.2 → £24 | £-4 → £11 | 52.7% → 42.9% | 35% → 18.7% |
| shop-2 | casual | 2.5 → 4.3 | 2.3 → 3.9 | £18.1 → £68.6 | £-7 → £36 | 55.1% → 30% | 51.7% → 27.7% |
| shop-2 | beginner | 3.4 → 5.6 | 3 → 5.1 | £77.6 → £181.9 | £41 → £135 | 29.9% → 8% | 30.3% → 13.7% |
| shop-2 | cautious | 3.7 → 5.9 | 3.3 → 5.4 | £172.6 → £327 | £120 → £261 | 11.5% → 1.8% | 2.7% → 0% |
| shop-2 | careless | 3.7 → 5.6 | 2.8 → 4.6 | £-29 → £-18.6 | £-38 → £-28 | 75.3% → 66.1% | 99.7% → 100% |

All strategies averaged 9.0 → 14.5 visits per completed day (+61%). More completed trades replenish inventory faster and increase XP; the early relocation milestone is consequently reached sooner. Gilded remains challenging for careless players, and profit is not guaranteed. The increase is substantial; owner playtesting should decide whether the longer daily interaction count feels better. No additional economic tuning was applied.

## Validation

- Local schedule tests: 5,000 schedules; both shop rules, permitted durations, exact 5 PM close, legacy current-day preservation, reload with active counter, no adjacent repeats, invalid save rejection, existing auction and lighting logic.
- Existing nine-visit test fixtures updated to use the actual saved duration and roster length. New traffic verification retains money/accounting and skill/risk checks, rather than applying nine-visit daily-volume targets to a longer day.
- Local restoration and valuation regression scripts completed. Local binary art check is unavailable without the full repository checkout; full CI must run unchanged artwork and browser checks before publication.

Reproduce from the repo: `node brass-broker/devtest/tests/economy.cjs <html-file> 300 52001 30 --shop=rusty-cog` (or `--shop=shop-2`); use the pinned baseline HTML or the revised HTML. Run the normal DEVTEST regression suite in CI before publishing.
