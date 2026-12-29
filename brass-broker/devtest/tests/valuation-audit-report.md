# Cogs & Coin — buying and selling valuation audit (2026-12-29)
Baseline main: c33e89268aa5c9fb4b86b726e4d63fc14a29a6bd (index blob 0689e3ccd2e9c9dae330c15a53b47ef0fe9fa598).
## Findings and scope
- The active item appraisal and 68% purchase target already used the individual UID; a low visible seller ask/counter or available cash capped the submitted recommendation. New labels distinguish the appraisal target from that cap and the blind quote-based recommendation. No seller repricing. Remove pre-negotiation private floor hint from low-cash notice.
- Replica buyers previously received +30 percentage points detection (except mistaken +5), causing all knowledgeable/expert buyers to detect most replicas. Restore profile-specific detection for imitations only. A recognized replica now retains fractional estimated value until final quote rounding; personal demand/interest can add limited practical/decorative value. Expert uninterested bargain hunters may refuse a recognized replica with a sub-£1 maximum. Genuine and altered quote calculations, underlying values, seller quotes, rarity and progression are unchanged. Existing saved quotes persist; next visits use new logic.
- No duplicate authenticity multiplier or global fallback found. Appraisal, payment and hidden exact value/base are not ordinary NPC pricing inputs. Known level-four player estimate is existing approved behavior and not used in the purchase recommendation.
## Method
15,000 ordinary seller/buyer quote pairs per shop per version, seeded independently per pair (840000–854999) with real shop-specific roster, catalog, physical evidence, demand and quote engine; only one displayed item per sampled buyer. Sample excludes components/restored collectibles; these have separate unchanged logic. Separately 1,000 actual nine-visit day paths per shop/version (970000–970999) simulate holding an appraised worn £1 compass acquired for £4, passing sellers, negotiating and declining buyers. Quote samples are opportunities, not completed sales. Percentages include refusals unless specified. P10/50/90 use ordered opening quotes; 0 means refusal. Seller distributions use asking price. All genuine/altered buyer distributions and all seller distributions are exactly equal between versions for these matched draws.
Reproduce: node brass-broker/devtest/tests/valuation-audit.cjs baseline.html brass-broker/devtest/index.html. Without baseline argument runs revised regression only.

## The Rusty Cog

### Customer opening offers
| Authenticity / expertise | N | £1 before → after | Refusals before → after | P10/median/P90 before → after (£) | Max before → after (£) |
|---|---:|---:|---:|---:|---:|
| Imitation / casual | 882 | 444 → 232 | 0 → 0 | 1/1/46 → 1/14/88 | 703 → 760 |
| Imitation / expert | 543 | 361 → 249 | 0 → 36 | 1/1/4 → 1/1/9 | 435 → 435 |
| Imitation / knowledgeable | 824 | 508 → 311 | 0 → 0 | 1/1/4 → 1/2/49 | 230 → 371 |
| Imitation / mistaken | 131 | 9 → 6 | 0 → 0 | 3/35/130 → 9/36/132 | 512 → 512 |
| Imitation / uninformed | 320 | 89 → 19 | 0 → 0 | 1/12/92 → 2/30/118 | 960 → 997 |
| Altered / casual | 726 | 0 → 0 | 0 → 0 | 7/23/81 → 7/23/81 | 889 → 889 |
| Altered / expert | 454 | 0 → 0 | 0 → 0 | 6/16/64 → 6/16/64 | 236 → 236 |
| Altered / knowledgeable | 670 | 0 → 0 | 0 → 0 | 6/18/55 → 6/18/55 | 534 → 534 |
| Altered / mistaken | 120 | 0 → 0 | 0 → 0 | 14/40/145 → 14/40/145 | 509 → 509 |
| Altered / uninformed | 275 | 0 → 0 | 0 → 0 | 7/29/99 → 7/29/99 | 727 → 727 |
| Genuine / casual | 3390 | 3 → 3 | 0 → 0 | 12/38/125 → 12/38/125 | 1690 → 1690 |
| Genuine / expert | 1912 | 0 → 0 | 0 → 0 | 14/40/137 → 14/40/137 | 1109 → 1109 |
| Genuine / knowledgeable | 3070 | 0 → 0 | 0 → 0 | 13/38/128 → 13/38/128 | 1435 → 1435 |
| Genuine / mistaken | 510 | 0 → 0 | 0 → 0 | 13/42/136 → 13/42/136 | 1583 → 1583 |
| Genuine / uninformed | 1173 | 0 → 0 | 0 → 0 | 12/35/120 → 12/35/120 | 532 → 532 |
| £1 imitation / casual | 546 | 393 → 210 | 0 → 0 | 1/1/29 → 1/11/40 | 83 → 88 |
| £1 imitation / expert | 326 | 316 → 214 | 0 → 35 | 1/1/1 → 0/1/3 | 40 → 68 |
| £1 imitation / knowledgeable | 478 | 454 → 283 | 0 → 0 | 1/1/1 → 1/1/29 | 57 → 75 |
| £1 imitation / mistaken | 79 | 9 → 6 | 0 → 0 | 1/25/51 → 9/27/52 | 65 → 65 |
| £1 imitation / uninformed | 176 | 70 → 15 | 0 → 0 | 1/12/35 → 2/19/39 | 61 → 89 |

### Seller asking prices
| Authenticity / expertise | N | £1 before → after | Refusals before → after | P10/median/P90 before → after (£) | Max before → after (£) |
|---|---:|---:|---:|---:|---:|
| Imitation / casual | 775 | 8 → 8 | 0 → 0 | 3/23/89 → 3/23/89 | 640 → 640 |
| Imitation / expert | 622 | 17 → 17 | 0 → 0 | 3/3/4 → 3/3/4 | 137 → 137 |
| Imitation / knowledgeable | 925 | 18 → 18 | 0 → 0 | 3/3/58 → 3/3/58 | 546 → 546 |
| Imitation / mistaken | 137 | 1 → 1 | 0 → 0 | 7/32/100 → 7/32/100 | 446 → 446 |
| Imitation / uninformed | 241 | 1 → 1 | 0 → 0 | 3/28/82 → 3/28/82 | 266 → 266 |
| Altered / casual | 633 | 0 → 0 | 0 → 0 | 9/28/99 → 9/28/99 | 717 → 717 |
| Altered / expert | 516 | 0 → 0 | 0 → 0 | 4/13/49 → 4/13/49 | 297 → 297 |
| Altered / knowledgeable | 771 | 1 → 1 | 0 → 0 | 5/18/69 → 5/18/69 | 431 → 431 |
| Altered / mistaken | 109 | 0 → 0 | 0 → 0 | 11/34/109 → 11/34/109 | 1020 → 1020 |
| Altered / uninformed | 216 | 1 → 1 | 0 → 0 | 9/28/89 → 9/28/89 | 452 → 452 |
| Genuine / casual | 2824 | 1 → 1 | 0 → 0 | 10/30/99 → 10/30/99 | 1043 → 1043 |
| Genuine / expert | 2307 | 0 → 0 | 0 → 0 | 10/30/93 → 10/30/93 | 1086 → 1086 |
| Genuine / knowledgeable | 3476 | 0 → 0 | 0 → 0 | 10/30/95 → 10/30/95 | 779 → 779 |
| Genuine / mistaken | 509 | 0 → 0 | 0 → 0 | 9/32/116 → 9/32/116 | 893 → 893 |
| Genuine / uninformed | 939 | 0 → 0 | 0 → 0 | 9/29/86 → 9/29/86 | 939 → 939 |

Same £1 compass, refused first £1 quote and received at least one subsequent quote: better later offer in 278/694 (40.1%) before, 348/483 (72.0%) after. Still all £1: 416 → 135 runs among those conditioned samples. Better than £1 does not necessarily mean profit.

## The Gilded Gear

### Customer opening offers
| Authenticity / expertise | N | £1 before → after | Refusals before → after | P10/median/P90 before → after (£) | Max before → after (£) |
|---|---:|---:|---:|---:|---:|
| Imitation / casual | 761 | 263 → 139 | 0 → 0 | 1/2/90 → 1/17/163 | 1208 → 1212 |
| Imitation / expert | 629 | 268 → 184 | 0 → 34 | 1/2/6 → 1/3/16 | 267 → 460 |
| Imitation / knowledgeable | 940 | 431 → 263 | 0 → 0 | 1/2/6 → 1/4/85 | 149 → 1148 |
| Imitation / mistaken | 126 | 10 → 5 | 0 → 0 | 2/51/221 → 5/56/221 | 806 → 806 |
| Imitation / uninformed | 266 | 66 → 27 | 0 → 0 | 1/8/123 → 1/39/181 | 962 → 962 |
| Altered / casual | 668 | 0 → 0 | 0 → 0 | 8/33/147 → 8/33/147 | 1085 → 1085 |
| Altered / expert | 477 | 0 → 0 | 0 → 0 | 7/29/100 → 7/29/100 | 518 → 518 |
| Altered / knowledgeable | 727 | 0 → 0 | 0 → 0 | 7/29/95 → 7/29/95 | 519 → 519 |
| Altered / mistaken | 116 | 0 → 0 | 0 → 0 | 14/61/201 → 14/61/201 | 1137 → 1137 |
| Altered / uninformed | 227 | 0 → 0 | 0 → 0 | 9/39/139 → 9/39/139 | 1313 → 1313 |
| Genuine / casual | 2886 | 0 → 0 | 0 → 0 | 14/59/194 → 14/59/194 | 1583 → 1583 |
| Genuine / expert | 2354 | 0 → 0 | 0 → 0 | 16/64/211 → 16/64/211 | 1444 → 1444 |
| Genuine / knowledgeable | 3327 | 0 → 0 | 0 → 0 | 16/66/207 → 16/66/207 | 1895 → 1895 |
| Genuine / mistaken | 487 | 0 → 0 | 0 → 0 | 15/66/222 → 15/66/222 | 1080 → 1080 |
| Genuine / uninformed | 1009 | 0 → 0 | 0 → 0 | 14/55/194 → 14/55/194 | 1356 → 1356 |
| £1 imitation / casual | 291 | 213 → 116 | 0 → 0 | 1/1/23 → 1/10/39 | 65 → 70 |
| £1 imitation / expert | 249 | 233 → 155 | 0 → 34 | 1/1/1 → 0/1/3 | 70 → 70 |
| £1 imitation / knowledgeable | 396 | 375 → 231 | 0 → 0 | 1/1/1 → 1/1/29 | 60 → 64 |
| £1 imitation / mistaken | 50 | 9 → 5 | 0 → 0 | 1/22/43 → 1/25/48 | 66 → 68 |
| £1 imitation / uninformed | 112 | 56 → 22 | 0 → 0 | 1/1/30 → 1/19/41 | 75 → 83 |

### Seller asking prices
| Authenticity / expertise | N | £1 before → after | Refusals before → after | P10/median/P90 before → after (£) | Max before → after (£) |
|---|---:|---:|---:|---:|---:|
| Imitation / casual | 564 | 4 → 4 | 0 → 0 | 3/41/172 → 3/41/172 | 1331 → 1331 |
| Imitation / expert | 783 | 29 → 29 | 0 → 0 | 3/3/8 → 3/3/8 | 511 → 511 |
| Imitation / knowledgeable | 1042 | 28 → 28 | 0 → 0 | 3/3/87 → 3/3/87 | 1185 → 1185 |
| Imitation / mistaken | 138 | 0 → 0 | 0 → 0 | 10/46/176 → 10/46/176 | 586 → 586 |
| Imitation / uninformed | 195 | 0 → 0 | 0 → 0 | 9/50/184 → 9/50/184 | 798 → 798 |
| Altered / casual | 466 | 0 → 0 | 0 → 0 | 12/59/193 → 12/59/193 | 757 → 757 |
| Altered / expert | 654 | 0 → 0 | 0 → 0 | 6/28/99 → 6/28/99 | 879 → 879 |
| Altered / knowledgeable | 844 | 1 → 1 | 0 → 0 | 8/33/145 → 8/33/145 | 1259 → 1259 |
| Altered / mistaken | 106 | 0 → 0 | 0 → 0 | 12/47/184 → 12/47/184 | 730 → 730 |
| Altered / uninformed | 145 | 0 → 0 | 0 → 0 | 12/41/125 → 12/41/125 | 1048 → 1048 |
| Genuine / casual | 2170 | 1 → 1 | 0 → 0 | 12/51/184 → 12/51/184 | 1640 → 1640 |
| Genuine / expert | 2918 | 0 → 0 | 0 → 0 | 14/56/179 → 14/56/179 | 1521 → 1521 |
| Genuine / knowledgeable | 3782 | 0 → 0 | 0 → 0 | 14/56/179 → 14/56/179 | 1512 → 1512 |
| Genuine / mistaken | 520 | 0 → 0 | 0 → 0 | 15/64/200 → 15/64/200 | 1504 → 1504 |
| Genuine / uninformed | 673 | 1 → 1 | 0 → 0 | 14/50/169 → 14/50/169 | 1470 → 1470 |

Same £1 compass, refused first £1 quote and received at least one subsequent quote: better later offer in 253/715 (35.4%) before, 327/522 (62.6%) after. Still all £1: 462 → 195 runs among those conditioned samples. Better than £1 does not necessarily mean profit.

## Validation boundary
Local quote and actual visit regressions passed; full repository browser/artwork regression and deployment are tracked separately in PR CI. Existing saves not modified. No public launch requested.
