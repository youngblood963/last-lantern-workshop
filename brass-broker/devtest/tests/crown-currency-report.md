# Crown & Cog / denomination revision — development checkpoint
Scope: protected DEVTEST only; draft PR, no merge or deployment yet.

## New denomination
- Starting £2,000; daily rent £150 / £450 / £750.
- Gilded relocation: £7,500 after rent, Level 5, £2,500 fee.
- Crown relocation: £25,000 after rent, Level 10, £7,500 fee.
- Appraisal £150, then £10 off per three completed appraisals to a £50 floor.
- Bank raises £50; estate raises £100; Crown raises £500.
- All 80 ordinary, 12 restoration and 8 grand acquisition catalog ranges multiplied by ten before generation/rounding.
- Version marker currencyScale:10; explicit one-time conversion of balance, expenses, paid/value/base of items, active quote (including perceived), auction lots and part receipts, restoration transaction values, and ledger amounts. Backup legacy payload when storage permits. No UID, time, knowledge, authenticity, reputation, count or rarity change.
- Not yet present: paid upgrades, employees, property, newspaper, persistent rivals. Their monetary values must be authored against the new scale. No broader rebalance.

## Paired simulations
100 seeds per strategy, 15 business days, no auctions, per-shop starting configurations as in tests/economy.cjs (Crown £1,750 old / £17,500 new). This is a model, not a guaranteed player outcome. 1,200 campaigns at each denomination across the three shops. Mean net per day before vs after, post values in new pounds:
| Policy | Rusty before/after | Gilded before/after | Crown before/after |
|---|---:|---:|---:|
| Casual | 92.5 / 914.3 | 75.9 / 761.9 | 261.5 / 2463.5 |
| Beginner | 138.4 / 1421 | 157.3 / 1549.4 | 493.2 / 5125.6 |
| Cautious | 217.3 / 2142 | 302.4 / 2983.4 | 777.4 / 7766.8 |
| Careless | 21.8 / 251.5 | -15.7 / -169.9 | 35.6 / 383.2 |

Crown: 14.5 visits/day, median daily net casual £1,199, cautious £5,064, careless -£236. Careless reached day 15 in 46% of trials; casual and cautious 100%. Pricing is provisional; 7.5% grand offers conditional on ordinary seller merchandise selection. Grand auctions excluded from paired runs, tested for actual settlement/reload separately.

## Validation and outstanding work
- Local VM: six focused tests passed (three Crown, three currency). Crown 24 occupied targets represented in DOM model; one confirmed auction debit and no duplicate receipt; relocation and migration reload preserved.
- Pre-scale Crown regression harness: 51 groups passed (asset-only assertions removed from local copy because repo assets not initially mounted). This is not a complete post-scale regression.
- Chromium unavailable locally (installed wrapper points to missing executable), so real desktop/mobile screenshot/click validation has not run. Added standalone browser test for 24 targets and asset decode.
- Existing legacy tests encode old cash and expected prices. Update those assertions to the new denomination, rerun complete CI, inspect desktop/mobile screenshots, and validate protected deployment before marking ready. Do not merge on current evidence.

## Artwork
Three generated original PNG masters archived separately in owner Library with SHA256 checksums. Repository contains WebP derivatives ~545 KiB total; four cases use separate position definitions, sprites, glass/frame overlays, and CSS book/empty mounts. Crown roster uses distinct identities with interim existing Gilded sprites. Planned Imperial Cabinet district metadata only: no fabricated competition or employees. Future upgrades can be added as separate scene layers.
