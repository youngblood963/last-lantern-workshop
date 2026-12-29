# Seller pricing validation — 29 December 2026

Actual embedded engine, 30,000 offers per tier per revision (180,000 combined). Same seeded customer, merchandise and urgency draws; no saved game touched. Price categories use asking price / catalog midpoint: low <25%, typical 25–100%, premium >100%. Bargain means ask <35% of actual resale. Catalog midpoint is not an exact valuation.

| Shop | Authenticity | Low before → after | Typical before → after | Premium before → after | Bargains before → after |
|---|---|---:|---:|---:|---:|
| rusty-cog | Imitation | 53.0% → 51.7% | 43.3% → 44.3% | 3.7% → 4.0% | 1.9% → 0.9% |
| rusty-cog | Altered | 26.4% → 32.1% | 69.8% → 63.7% | 3.8% → 4.2% | 2.0% → 6.1% |
| rusty-cog | Genuine | 7.3% → 15.8% | 86.5% → 77.5% | 6.2% → 6.7% | 8.4% → 17.4% |
| shop-2 | Imitation | 56.7% → 54.8% | 37.3% → 38.7% | 6.0% → 6.5% | 2.4% → 1.2% |
| shop-2 | Altered | 22.4% → 28.4% | 71.0% → 65.3% | 6.7% → 6.3% | 2.6% → 6.5% |
| shop-2 | Genuine | 5.4% → 13.1% | 82.1% → 76.2% | 12.5% → 10.7% | 6.7% → 15.6% |
| shop-3 | Imitation | 57.7% → 55.1% | 36.7% → 39.1% | 5.6% → 5.8% | 2.3% → 1.0% |
| shop-3 | Altered | 22.4% → 28.5% | 71.2% → 65.3% | 6.4% → 6.2% | 2.2% → 6.2% |
| shop-3 | Genuine | 5.4% → 13.4% | 82.5% → 75.9% | 12.1% → 10.7% | 7.0% → 16.1% |

## Median imitation asking price relative to catalog midpoint

| Shop | Uninformed | Casual | Knowledgeable | Expert | Mistaken |
|---|---:|---:|---:|---:|---:|
| rusty-cog | 52.4% → 42.4% | 50.5% → 43.9% | 10.7% → 8.4% | 4.8% → 4.7% | 58.9% → 51.0% |
| shop-2 | 59.8% → 48.9% | 58.6% → 50.0% | 7.6% → 9.7% | 3.6% → 5.5% | 71.4% → 58.0% |
| shop-3 | 57.0% → 47.7% | 58.9% → 49.6% | 3.9% → 9.9% | 2.3% → 5.6% | 71.9% → 57.3% |

The accompanying CSV contains every naturally sampled merchandise type/authenticity/expertise cell (counts, P10/median/P90 pounds, normalized quantiles, category counts). Sparse rare cells are descriptive, not statistically conclusive. Seller valuation never reads instance base, price, paid cost, appraisal flag or player XP; condition/craft and probabilistic authenticity evidence feed one perceived valuation. The actual buyer model, original catalog, rarity and urgency probabilities, and saved active offers are unchanged. Existing forced-liquidation and sealed-lot rules remain separate. The previous £30 minimum seller ask is now £1, rounded only at the final quote.
