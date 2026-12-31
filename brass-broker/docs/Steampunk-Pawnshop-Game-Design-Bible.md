# Cogs & Coin™ — Game Design Bible
**Last Lantern Workshop™ · v0.8 · 2026-12-28**
Official title: **Cogs & Coin™**. Shop 1: The Rusty Cog. The previous working title was The Brass Broker. Protected URL remains unchanged.

## Vision
A cozy, atmospheric Victorian steampunk trading and collecting game. Each interaction should present a decision, discovery or reward. The player operates a working-class pawnshop from behind the counter, learns to recognize curios, balances liquidity and collectibles, and eventually earns access to more prestigious shops. The long-term vision is an open-ended merchant, collector and property-owner simulation: financial growth, knowledge and shop advancement reinforce one another. No public launch is authorized.

## Official branding (2026-12-28)
- Source of truth: approved [Cogs-and-Coin-Artwork-Clockwork-Source.zip](https://chatgpt.com/library?file_id=libfile_cdd92bd9e6a88191aa9a802ad316f424&account_id=personal), containing the original rotor/chain atlas artwork and renderer. No new artwork generated.
- The logo appears on the protected game header. Creator's Workshop selector displays Cogs & Coin™. The Rusty Cog remains the shop name. No public storefront link or access-policy change.
- The approved 8-second motion uses a synchronized mechanical click track and finishes at the exact approved upright pose; a 0.25-second hold at the stop includes a final metallic clunk. The web MP4 is cropped and compressed from the original render, not redrawn.
- Animate once per page load, no looping. Clicking/tapping or keyboard-activating the logo replays the sequence with audio. Browser autoplay restrictions can mute the initial animation; replay is audible. Reduced-motion preference displays the static artwork until explicitly replayed. No game time, state, or save keys change.
- Static promotional master: `devtest/branding/cogs-and-coin-static.png` (1600×480, exact approved upright frame). Web playback: `devtest/branding/cogs-and-coin-clockwork.mp4` (960×150, H.264/AAC); replay controller `devtest/branding/clockwork.js`. Both remain under the existing protected game path. Public-facing promotional placement is not part of this DEVTEST update.

## Official character art direction (owner-approved, 2026-12-28)

**Cinematic photorealism** is the visual standard for all new and replacement character artwork. The visual reference is the owner-approved [Victorian Steampunk Portrait in a Clockwork Workshop.png](https://chatgpt.com/library?file_id=libfile_96d94ffb1e1081919f6dbbacf8113cb9&account_id=personal). Match the reference's realism and atmosphere, not a particular person's identity. This standard supersedes the illustrative style of the initial sprite roster without invalidating the approved roster or gameplay.

### Character production standards
- Realistic human faces, expressions, anatomy and proportions; natural variation in age, build and individual features.
- Detailed Victorian steampunk clothing appropriate to profession, social station and setting; believable mechanical accessories rather than arbitrary decorative gears.
- Natural material textures (fabric, leather, metal, skin) and warm, cinematic lighting compatible with the established shop interior.
- Transparent sprite backgrounds; clean alpha edges, consistent scale, camera perspective and placement from behind the shop counter.
- Preserve existing roster IDs, distinct identities, names, visitor behaviors and functionality when artwork is replaced. Appearance is not evidence of honesty, item authenticity or transaction intent.

### Social-class progression
| Shop | Customer art and social direction |
|---|---|
| 1 — The Rusty Cog | Working-class citizens, scavengers, thieves and struggling tradespeople; worn practical clothing and tools. |
| 2 — Name TBD | Successful merchants, engineers and skilled professionals; well-maintained professional clothing and trade-specific accessories. |
| 3 — Name TBD | Wealthy collectors, aristocrats and prestigious inventors; refined garments, exceptional craftsmanship and prestigious mechanical accessories. |

The progression is a visual and world-building standard, not a change to implemented economy, visitor selection, rarity weights or unlock conditions. Shops 2 and 3 remain planned.

### Photorealistic roster replacement (owner-authorized, 2026-12-28)
The owner-approved [Hopeful Victorian Street Urchin Customer.png](https://chatgpt.com/library?file_id=libfile_b064d71b48c8819181ac4fedc20ded0c&account_id=personal) is retained byte-for-byte as the source master, cropped and uniformly scaled only for the production atlas. The owner authorized Vesper to replace the other eleven sprites independently, superseding the earlier individual artwork approval requirement. These replacement designs preserve the original characters' age ranges, distinct faces, occupations, silhouettes and working-class Victorian steampunk clothing. All twelve IDs, sprite indices, budgets, preferences, dialogue and other engine behaviors remain unchanged.
- Production source pack: [The-Rusty-Cog-Photorealistic-Customer-Sprites.zip](https://chatgpt.com/library?file_id=libfile_c426c4c5f2008191b76a35ce75ab1b78&account_id=personal). Includes exact approved urchin master, three transparent source sheets, normalized atlas, manifest and placement review.
- The production atlas is 1440×1620 lossily compressed WebP with transparency, with twelve 360×540 cells in the original 4×3 order. Scale and baseline are consistent, with shorter street urchin and pensioner; taller top-hatted gentleman. No changes to camera, counter mask, scene layout or game code.
- All 12 cells passed alpha, dimensions, crop and distinct ID/order checks. [Placement review](https://chatgpt.com/library?file_id=libfile_c9cc8548c95081919419f415457c8652&account_id=personal) uses the actual shop background and CSS placement/counter clipping; it is a static simulation rather than a browser screenshot. Node gameplay regression suite passed. Run the existing twelve-customer browser drawing tests and protected DEVTEST validation before declaring the rollout live.

## Approved visual foundation
- Preserve protected route `brass-broker/devtest/`, existing `shop.png` (1672×941 behind-counter interior), `curios.png` (3×3 transparent item atlas), original clock, scene mask, wall cabinet and six shelves.
- Clock starts 08:00; nine visits consume 45/75/50/70/50/70/45/75/60 minutes. Closes at 17:00. The lighting anchors interpolate at 08:00, 12:00, 15:00 and 17:00 using existing window, lamp and furnace layers. Inspection, price deliberation, appraisal and cabinet actions consume no time.
- Photorealistic customer pack: `The-Rusty-Cog-Photorealistic-Customer-Sprites.zip`, Library. Manifest `customer-roster.json` and normalized 4×3 transparent WebP atlas `customer-roster.webp` preserve the existing 12-cell mapping. The earlier illustrative source pack remains archived as legacy art, not the new visual standard.
- Existing item art is reused, not redrawn. The 21 new missing objects are represented by a clearly labelled **Art pending** card in the prototype, not a borrowed image or a claim of completed art. These are the exact outstanding sprite requests below.

## Customer roster
Budget and minimum fraction are provisional game parameters (not real historical economics). Seller intent is independent of appearance and authenticity; every character can possess any type, with category preferences within a rolled tier. The visitor may be honest, mistaken or uninformed without a visual stereotype. Buyers' budgets cap actual negotiation.

| Customer / id | Buyer budget | Seller floor fraction | Interests |
|---|---:|---:|---|
| Street Urchin / street-urchin | £24 | .43 | tools, decor |
| Pickpocket / pickpocket | £45 | .50 | precision, decor |
| Factory Worker / factory-worker | £72 | .57 | tools, clockwork |
| Elderly Pensioner / elderly-pensioner | £100 | .61 | decor, clockwork |
| Chimney Sweep / chimney-sweep | £34 | .46 | tools, decor |
| Struggling Inventor / struggling-inventor | £145 | .64 | clockwork, precision |
| Railroad Worker / railroad-worker | £98 | .62 | tools, precision |
| Scrap Dealer / scrap-dealer | £150 | .52 | tools, clockwork |
| Traveling Peddler / traveling-peddler | £165 | .66 | decor, precision |
| Market Woman / market-woman | £90 | .59 | decor, tools |
| Unemployed Mechanic / unemployed-mechanic | £65 | .50 | tools, clockwork |
| Suspicious Gentleman / suspicious-gentleman | £280 | .68 | precision, clockwork |

## Daily loop and economy
- Shuffle all 12, draw nine without replacement. Independently shuffle five seller and four buyer intents per day. Opening buyer with no stock becomes seller; a later buyer without an affordable candidate requests suitable merchandise and can be dismissed. This is a provisional guardrail, not a hard morning/afternoon phase.
- A seller presents one unique item, asking price and basic guide. Offer a whole-pound amount, pay full asking price, or pass. Up to two negotiation offers; a failed first offer produces a counter, a failed second ends the visit. Successful purchase or refusal advances exactly one slot; insufficient cash or capacity does not consume a slot.
- Buyers choose affordable stock, preferring their interests, and cap their maximum by budget. Counteroffer, accept or decline. True resale value informs their offers, but margins can be positive or negative. No auto-sell-all. Buying or selling earns 10 knowledge XP, regardless of margin. Reputation retained as visible feedback; it does not yet gate progression.
- Start £200 cash, six sale shelves, one independent cabinet, £25 daily rent. Inventory persists through the night. Cabinet accepts a single favorite or swap; returning requires shelf space. If a buyer targets an item then it is moved to the cabinet, that buyer loses its target. When rent is short, unprotected stock is liquidated at 75% of simulated resale value until covered; cabinet is excluded. Insolvency closes the run. No fixed campaign length yet; continue daily until insolvency. Later revisit rent and guarantee adequate endgame resale.
- Legacy v1 demo save remains untouched in localStorage. Phase One uses `llw.brassbroker.phase1.v2`, stores version 2 and validates on load. A legacy or invalid save starts a new Phase One game. New run clears only the current game through replacement of the v2 save. No migration of old fixed-phase stock.

## Merchandise model
Type = `id,name,tier,lo,hi,group,art,guide`. The catalog table gives provisional baseline values for genuine, sound-condition pieces under the existing prototype; these are to be reconciled with the approved item-specific price-guide redesign below, not guaranteed asking or resale prices. Instance = `uid,id,condition,auth,base,value,appraised,paid,day`. Instance UID is unique even for the same type. Seller type rarity rolls first by tier weight, then selects among all tier items, with customer category preference (65% if matching). All types stay reachable; condition and authenticity roll independently of customer and tier. No label exposes rarity before knowledge/appraisal.

| Tier | Types | Weight |
|---|---:|---:|
| Common | 12 | 50% |
| Uncommon | 8 | 30% |
| Rare | 5 | 15% |
| Epic | 3 | 4% |
| Legendary | 2 | 1% |

Current prototype baseline retained for price-guide consistency (owner balance review pending): a condition is uniformly sampled: Worn .55; Fair .80; Good 1; Excellent 1.22. Authenticity: Imitation 18% (.025), unverified replacement parts 15% (.42), Genuine 67% (1). Base is uniformly sampled in its type band; simulated value is base × condition × authenticity, rounded to a minimum of £1. An imitation legendary can therefore be worth less than a sound genuine common. Sellers sometimes overestimate imitations; ask uses 62–98% of perceived value, with floor adjusted by character and knowledge. Actual buyer offer is not guaranteed by guide or appraisal. Base prices, rarity, probabilities and buyer budgets are intentionally tunable.

## Catalog (30 types)
Art reference A0–A8 = zero-based cell in `curios.png` row-major. **Pending** = no approved final sprite, placeholder in build. Asset request: transparent centered Victorian steampunk isolated object, coherent lighting and no background. No rarity icon or color on unknown instances.

| ID | Name | Tier | Value band | Group | Art | Guide |
|---|---|---|---:|---|---|---|
| watch | Brass pocket watch | Common | £40–£85 | precision | A0 | Check the crown and movement marks. |
| compass | Brass field compass | Common | £25–£55 | precision | A3 | Look for a freely moving needle and clear dial. |
| gauge | Pressure gauge | Common | £18–£38 | tools | Pending | Check the needle and calibration stamp. |
| oilcan | Copper oil can | Common | £12–£30 | tools | Pending | Inspect the spout and solder seams. |
| wallet | Leather tool case | Common | £18–£36 | tools | A8 | Check the stitching, clasp and leather. |
| key | Winding key set | Common | £12–£28 | tools | Pending | A matched set commands more than loose keys. |
| lantern | Railway signal lantern | Common | £24–£55 | tools | Pending | Inspect the colored lens and wick holder. |
| thimble | Brass sewing thimble | Common | £8–£22 | decor | Pending | Look for a maker’s punch beneath the rim. |
| spanner | Adjustable brass spanner | Common | £16–£35 | tools | Pending | Check the jaw for play and wear. |
| vase | Blue-and-white vase | Common | £25–£65 | decor | A6 | Compare the glaze, foot and maker’s mark. |
| lock | Engraved padlock | Common | £20–£42 | tools | Pending | Check the key and the working latch. |
| inkwell | Travelling inkwell | Common | £14–£34 | decor | Pending | Check the seal and hinge. |
| silver | Silver medallion | Uncommon | £48–£85 | decor | A1 | Compare edge marks with known dies. |
| musicbox | Ornate music box | Uncommon | £48–£105 | clockwork | Pending | Inspect the cylinder pins and comb. |
| butterfly | Mechanical butterfly | Uncommon | £46–£100 | clockwork | Pending | Look for balanced wings and delicate gears. |
| engraver | Engraver’s toolkit | Uncommon | £52–£95 | tools | Pending | Count matching blades and inspect handles. |
| spyglass | Antique spyglass | Uncommon | £55–£110 | precision | Pending | Check lens clarity and tube fit. |
| camera | Brass plate camera | Uncommon | £70–£125 | precision | A5 | Inspect the shutter, bellows and lens. |
| cassette | Miniature phonograph | Uncommon | £55–£100 | clockwork | A7 | Check crank, horn and soundbox. |
| barometer | Ship’s aneroid barometer | Uncommon | £60–£115 | precision | Pending | Inspect the movement and calibration seal. |
| ring | Gold signet ring | Rare | £90–£165 | decor | A4 | Compare the hallmark and stone setting. |
| toy | Mechanical songbird | Rare | £95–£170 | clockwork | A2 | Look for original winding mechanism and feather tooling. |
| heart | Automaton heart | Rare | £125–£210 | clockwork | Pending | Inspect brass valves and timing assembly. |
| chronometer | Airship captain’s chronometer | Rare | £145–£225 | precision | Pending | Look for a precision balance and provenance. |
| astrolabe | Guild astrolabe | Rare | £100–£180 | precision | Pending | Check engraved scales and the rotating rete. |
| aether | Experimental aether engine | Epic | £230–£420 | clockwork | Pending | Inspect the containment housing and workshop serial. |
| telescope | Royal astronomer’s telescope | Epic | £250–£460 | precision | Pending | Examine optical mounts and estate markings. |
| cipher | Diplomat’s cipher machine | Epic | £210–£380 | clockwork | Pending | Check cipher wheels and the locking mechanism. |
| clockheart | Clockmaker’s Heart | Legendary | £550–£900 | clockwork | Pending | Compare the intricate movement with guild legends. |
| automaton | Emperor’s Golden Automaton | Legendary | £750–£1300 | clockwork | Pending | Inspect goldwork, joints and imperial marks. |

## Knowledge and appraisal
**Owner-approved design revision (2026-12-28; implementation and balance validation pending).** The playtest reported that appraising one vase appears to remove the need to appraise later vases. This is a bug report, not a verified root cause.

- 10 XP per completed negotiated or accepted purchase/sale; 30 XP per level. At Lv1: visible wear, item-type price guide and inspection advice, not the actual instance's value. Lv2: explicit condition clue; Lv3: tentative authenticity clue; Lv4: estimated type rarity and instance resale range ±30%. Preserve existing knowledge-based purchase floor improvements (3.5% per additional level, capped at 22%). Experience improves judgment; it never converts an unknown item into a certified appraisal solely because its type has been encountered before.
- Appraisal starts at **£15**, paid upfront. Each three completed paid appraisals reduces the fee by £1, to **£5 minimum**, independent of XP (fee = max(5, 15 − floor(completedPaidAppraisals / 3))). The successful appraisal pays the fee once and advances the discount count once; no charge for a repeat appraisal of the same instance or failed/insufficient-funds attempt. This replaces the prior £5-to-£2 schedule.
- Appraisal applies to the **unique item instance UID**, never the catalog type ID. Every new vase, watch, or any other item rolls its own authenticity, condition and value independently. Two identical-looking objects may be materially different. The specific item's appraisal persists while visiting, after purchase, on sale shelves, in the personal cabinet, in future storage, and across save/reload. It does not reveal any other instance. Audit the reported bug and preserve compatible existing instance records rather than resetting saves unnecessarily.
- A full appraisal reveals that particular item's assessed condition, authenticity, type rarity and estimated resale value (not a guaranteed selling price).

### Item-specific price guides

Restore a visible reference guide with plausible pound-value ranges for each catalog item by relevant authenticity and condition/functionality classification. These are reference ranges, not a revelation of the current object's underlying attributes or a guaranteed sale price. Mechanical items distinguish genuine nonworking, working and excellent examples; nonmechanical items (e.g. a vase) use meaningful condition distinctions rather than a nonsensical working/nonworking label. Include imitation/counterfeit and appropriate replacement-parts/altered classifications where relevant. Keep names and categories consistent with the instance model.

Example (illustrative, not approved final catalog pricing):

| Brass pocket watch classification | Guide range |
|---|---:|
| Counterfeit | £15–£30 |
| Genuine, nonworking | £35–£60 |
| Genuine, working | £100–£115 |
| Genuine, excellent condition | £130–£150 |

Phase A implements all 30 reference guides using the actual existing valuation model, without additional discounts or changing saved values. The original £40–85 watch baseline yields £1–3 imitation, £9–44 altered/parts, £22–47 nonworking, £32–85 working and £49–104 excellent; the earlier example remains illustrative. Mechanical condition labels map worn to nonworking, fair/good to working, excellent to excellent; nonmechanical labels retain condition distinctions. Owner balance review is required before modifying the bands or probabilities.  Reconcile the hidden generation model with these displayed ranges so a rolled object's value is coherent with its rolled classification; avoid accidentally multiplying discounts twice. Keep the current catalog IDs, art and rarity weights. The specific bands and classification probabilities need an economy review, especially against starting cash (£200), daily rent (£25), buyer budgets and the higher appraisal fee. Do not silently adopt these illustrative watch prices as a finalized economy.

## Shop progression (data only; provisional)
| Shop | Name | Capacity | Required level | Cash required | Tier weights |
|---|---|---:|---:|---:|---|
| 1 | The Rusty Cog | 6 | 1 | £0 | 50/30/15/4/1 |
| 2 | TBD | 10 | 5 | £750 | 35/33/22/8/2 |
| 3 | TBD | 14 | 10 | £2,500 | 20/30/30/15/5 |

No Shop 2/3 scene, customer roster, advancement button or travel implementation in this pass. Both knowledge and cash required for eventual unlock. All numbers and later weights require owner approval. High-value buyers are deliberately scarce at Shop 1; assess viable options for rare/legendary liquidation without compromising cabinet safety.

### Three interconnected progression tracks (owner-approved direction)

- **Shop progression:** preserve the 6 → 10 → 14 shelf path and cash-plus-knowledge unlock requirements. Each shop is a distinct photorealistic interior with a new social-class customer roster, higher average merchandise quality/rarity, larger buyer budgets and greater operating expenses. Existing numbers/weights above remain provisional. Upgrades are not replaced by property ownership. Ordinary items remain relevant at prestigious shops; rare surprise discoveries remain possible at The Rusty Cog.
- **Financial progression:** build liquidity through trade, replenish merchandise at auctions, move into higher-value lots and eventually acquire commercial/property assets. Track cash separately from merchandise, personal collection, property and eventual net worth. Higher wealth expands options, not automatic mastery.
- **Knowledge progression:** improve identification, negotiation and auction judgment through experience and deliberate information gathering; knowledge helps qualify for later shops. Do not let cash alone bypass the knowledge gates.
- Open-ended play remains the intended direction. No forced campaign ending tied to the first auction or shop upgrade.

## Collector’s Journal and normal stock storage (owner-approved; Phase B review implementation)

| Shop | Selling shelves | Ordinary backroom |
|---|---:|---:|
| The Rusty Cog | 6 | 12 |
| Shop Two (planned) | 10 | 24 |
| Shop Three (planned) | 14 | 36 |

- Regular purchases fill selling shelves first, then the ordinary backroom. The purchase UI indicates overflow; full combined capacity blocks purchase without charge or visitor advancement. Auction winnings still go directly into the same backroom and must fit before any bid is committed. The cabinet is a separate single protected specimen slot.
- Both stock locations show counts, inspection/appraisal and manual two-way transfers. A buyer only considers displayed stock; moving a targeted item into storage cancels that offer safely without advancing time. UID, appraisal, value, condition, authenticity and paid cost are unchanged through all transfers. Rent liquidates unprotected shelves first, then storage; cabinet excluded.
- The Collector’s Journal tracks all 30 catalog IDs, stable order, seven pages (common 6+6; uncommon 4+4; rare 5; epic 3; legendary 2). At most six per page; no fake entries. Original aged paper/leather/brass UI. Before acquisition a genuinely blackened approved atlas alpha silhouette (or neutral black placeholder for missing art) and “???” only, no name/description/price or hidden instance information.
- First successful normal purchase or won auction permanently records a type; viewing offers or losing auctions does not. Sales, rent liquidation, cabinet and stock transfers never erase discoveries. Counterfeit and unappraised acquisitions reveal type only; only an actual appraised genuine acquired specimen records genuine confirmation and best confirmed condition. Appraising an offer before purchase does not unlock anything unless acquired. The cabinet-retained marker reflects current ownership; discovery and genuine counts are separate.
- Same v2 save key; migration initializes missing journal from currently owned specimens, exact retained “Bought … for £…” ledger entries, and completed won-lot revealed IDs. Only owned genuine/appraised records establish prior genuine confirmation. The bounded ledger cannot recover earlier sold discoveries whose purchase record is gone, and sold prior specimen authenticity/condition cannot safely be inferred. New runs reset journal. No existing valid saves reset.
- No new art or audio generated; original 9-item alpha atlas remains byte-identical, 21 missing items get neutral temporary placeholders. Revealed entries use the existing item-specific inspection description. Acquisition-only written discovery notice, no chime until approved audio is supplied.
- All 25 local deterministic test groups passed including 6+12 capacity, Day 1 overflow, targeted transfer, independent appraisal, all 30 entries and seven pages, independent confirmed genuineness, sale/liquidation, migration, auction settlement and reload. Draft PR #463 browser verification passed in run #52412369344 (desktop/mobile, journal silhouette/reveal, navigation, stock transfers and auction settlement/reload); no protected release or owner approval yet. Future shops remain configuration only.

## Auctions and future property system (owner-approved direction; Phase B private prototype)

### Phase B review build (separate from Phase A release)
- **Current review build:** [offline auction, journal and inventory review](https://chatgpt.com/library?file_id=libfile_58766330d3c88191b8e48da074a854cc&account_id=personal), [QA and migration details](https://chatgpt.com/library?file_id=libfile_5b874e01f7e88191afa7d6b234979392&account_id=personal), [static desktop/mobile layout preview](https://chatgpt.com/library?file_id=libfile_76f91b35dd848191bc0086d601abf080&account_id=personal). Earlier six-slot auction review archive is superseded. The private static preview is not a browser screenshot; actual screenshots were generated in the CI runner, not published to the public source repository.
- Private source and test build: [draft PR #463](https://github.com/youngblood963/last-lantern-workshop/pull/463). [Playable offline review](https://chatgpt.com/library?file_id=libfile_f208136c5a4c8191a3f4aa2fd78f7986&account_id=personal) and [prototype parameters](https://chatgpt.com/library?file_id=libfile_ed46edc0eefc8191a9b0e09d693cdbe3&account_id=personal). Phase A [full 30-type guide review](https://chatgpt.com/library?file_id=libfile_d689b7c9193481919b625404b4e990ae&account_id=personal).
- Three sealed bank boxes on day 5 and every fifth day, available before first completed ordinary visit. No real-time wait or clock change. Boxes contain 1/2/3 objects, with £10/15/20 opening lead bids; £5 raises and per-lot rival ceilings. Player retains £25 rent reserve. First completed shop visit skips unfinished lots.
- Auction-only provisional rarity weights 62/29/8/1/0; existing normal-shop rarity, independent authenticity and condition remain unchanged. Sealed contents and rival ceilings are saved on first attendance, revealed only for a won lot. A single synchronous cash settlement allocates cost evenly by item with integer remainder; no appraisal/XP for winning alone.
- Twelve backroom spaces from Day 1 (supersedes the six-slot auction-only baseline), manual two-way transfers with selling shelves; no bidding when winnings cannot fit. Appraisals use exact live UIDs in storage. Rent liquidates shelf stock first, then backroom if needed, never the cabinet. Valid legacy v2 saves retain existing state and initialize empty storage/auction history, same key and no reset.
- Temporary modal uses existing shop assets and brass UI, no final auction scene art. All 19 Node groups passed, including legacy, Day 5/10, skip, win, repeat, liquidity/storage, transfer and reload. Seeded Day 5 cash £420 → £395 after first lot; test oracle not a guarantee of typical viability. Browser coverage added but not yet verified; review build is not authorized for release until owner reviews the parameters.
- Later tiers, property systems and shop expansion remain plan only.

### Early game: sealed-lot auctions
- Make an optional auction available each fifth in-game day, starting Day 5, as an alternate source of stock rather than a required visit. No obligation to bid or win. The ordinary shop/trading path remains viable.
- Begin with sealed unclaimed bank deposit boxes, with abandoned workshop crates, estate trunks and unclaimed railway luggage as future lot variations. A short external description provides uncertain clues; no item-by-item inspection or hidden truth before bidding.
- Compete against rival merchants with distinct budgets and bidding tendencies; raise a bid or withdraw. Paid winning lots reveal contents only after settlement. Contents can include common goods/junk, genuine or imitation items and rare finds. No guaranteed profit or mandatory legendary prize.
- Suggested initial structure: 3–5 lots per auction. Lot quantity, bidding increments, budgets, simulated auction timing/shop visit interaction and price/rarity distributions are provisional design parameters; validate against the actual economy, especially Day 5 affordability.
- Winning merchandise uses the same unique-instance generation, authenticity, condition, price guide and appraisal rules as shop merchandise. Acquisition, cost allocation and save persistence need clear handling. Add bounded backroom storage so a multi-item lot can be received when shelves are occupied, with player-controlled transfers to available sale shelves; capacity and handling of lots that won't fit must be explicit before a bid is committed. No automatic disposal outside established rent liquidation, free overflow or bypass of cabinet safety.
- Prevent duplicate charges, negative cash, repeated collection, rerolling sealed outcomes on reload and bids beyond available funds. The auction flow must be optional and allow clean return to the shop.
- Higher-level auctions unlock as the merchant advances: more substantial estate collections, workshop contents and prestigious rare curios. Exact unlock conditions are to be tuned rather than hardcoded prematurely.

### Late game: property and business auctions (concept only)
- Expand the auction system to warehouses, foreclosed businesses, factories, estates and commercial properties as wealth and knowledge grow.
- Potential uses: warehouse storage, rental income, restoration workshops, additional retail locations, personal collection estates, and eventually hosting auctions. These are candidates, not finalized mechanics or guaranteed passive returns.
- Properties supplement, rather than substitute for, the core shop progression. Acquisition costs, recurring expenses, capacity, income, unlock gates and ownership mechanics will require a separate design/balance pass before implementation. Do not build a full property simulation in the first auction prototype.


## Implemented vs. planned
Implemented: approved 12-cell customer atlas, daily mixed trades, nine unique visitors, 30 item types, five weighted tiers, distinct type/instance data and independent condition/authenticity; cash, reputation, inventory, cabinet, clock/lighting, appraisal loyalty and knowledge; new versioned save; shop progression configuration.

Not final: Phase B sealed-lot auction, journal and expanded stock owner review, later auction tiers and property systems, direct signed-in live verification of the photorealistic roster, 21 item art sprites, full economy tuning, later shops and customer behavior, campaign length, unlock conditions, collection expansion, other features. No public storefront link added. Official title updated; route and save keys unchanged.

## QA
- Phase A local validation passed: opposite-authenticity vases, exact UID and stale-request rejection, independent fee/disclosure, purchase/cabinet/reload, 0/3/6/9 milestones and floor, 30 guides and 9,000 rolled samples, plus four-day selective appraisal smoke (£420 cash, £59 fees). The current baseline already used per-instance flags; a type-wide carryover was not reproduced, but the appraisal action now resolves only a live UID. Phase A desktop/mobile browser and website-link CI passed in PR #462; merged into main. Main publish workflow succeeded; no direct signed-in protected URL playtest performed.
- The photorealistic roster browser regression passed in PR #461; merged into main. Protected deployment verification remains pending.
- Phase B local acceptance and desktop/mobile browser verification passed; no auction deployment before owner review.
- Node deterministic tests (`devtest/tests/demo.cjs`): 100,000 item rolls, all 30 reachable, sample counts 50,077 / 30,058 / 15,033 / 3,879 / 953; daily uniqueness and all 12 customers; fees/loyalty; invalid negotiation and clock; distinct instance IDs; shelf capacity; cabinet protection; margins and XP; save/reload; four-day playthrough; account reconciliation; insolvency. Seeded four-day route finishes with £479 and 330 XP (balance smoke, not proof of final tuning).
- Browser verification script `devtest/tests/browser.py`: all customer cells and all item states, actual rendered image pixels, clock, appraisal, purchase, shelf, cabinet, save/reload, mobile width. Local Chromium executable unavailable, so the repository’s dedicated Brass Broker workflow runs the browser check. First CI attempt verified visible pixels for all 12 sprites and all 30 merchandise states, but the final network assertion caught a failed image request during the toggling/reload test. The revised test independently decodes all three assets and reports failed requests other than explicit known-asset cancellations. Final validation status is tracked in PR #459.



## Merchandise presentation and protected collectibles — draft, 2026-12-31
- Ordinary, oversized indoor, and existing estate-scale Grand Acquisition display classes are separate from value, rarity and ownership. Initial seven definite oversized IDs only; ambiguous scale remains unchanged pending director approval.
- Protected glass cases render a conservative allowlist of appropriately sized favorites. Larger favorites remain fully protected and manageable from inventory, without a glass-case sprite. Existing 1/2/3 limits and save identities remain unchanged.
- All shops have access to a paginated photo book; oversized stock still counts against ordinary capacity. Oversized customer inspection uses an overlay, not shop navigation, with no transaction or time change.
- Apartment: existing four shared protected positions, special items represented in album. Townhouse/mansion: ordinary 12/24 positions plus two/four protected indoor display positions respectively; collection limits 14/28 total, reserve rotates into display, no additional unlimited album capacity. Mansion estate browsing uses existing contextual Grand Acquisition artwork; distinct dock/hangar/railway/garage environment art not yet available. No mansion photo album.
- Local Node VM merchandise expansion, empire, empire management and new protected display checks passed. Actual browser screenshots and full responsive review pending; local Chromium executable missing. This is a draft, not a deployed feature. Scale audit and visual verification still required before merging.

### Estate destination and owner preview follow-up (draft)
The approved garage, railway engine house, harbor and airship hangar backgrounds are now available in mansion estate navigation. One active bay displays one selected owned acquisition; the established contextual acquisition image is retained (not a transparent physical object cutout). The organ belongs in the mansion oversized gallery, not a separate music room. Estate photo assets are still contextual; physical cutout placement is not claimed. Added a branch-scoped owner screenshot capture workflow; no publication or deployment. Crown and empire VM regression suites passed again locally.

- Director approval (2026-12-31): Emperor’s Golden Automaton (`automaton`) is explicitly a human-scale mechanical antique, uses the shared oversized showroom, photo book and residential display presentation, and keeps its existing ordinary inventory capacity, valuation and rarity. Eight definite oversized IDs are now approved. Actual preview capture added for desktop and mobile.

- Director approval (2026-12-31): Six additional full-sized indoor collectibles: Royal astronomer’s telescope (`telescope`), Experimental aether engine (`aether`), The Aether Cathedral Rose (`rest_rose_window`), Royal mechanical fountain (`royal_singing_fountain`), Sunburst dressing mirror (`gilt_mirror`) and Pneumatic moving panorama (`pneumatic_painting`). Mirror and panorama use wall-height anchors in showroom and residences; components and other ambiguous candidates remain unchanged. 14 total approved oversized catalog IDs, independent of valuations and inventory classes.


- Director approval (2026-12-31), second round: jeweled ceremonial shield (`ceremonial_shield`), copper architectural relief (`etched_copper_relief`), imperial gemstone mosaic (`imperial_gem_mosaic`) and Victorian stained-glass rose medallion (`rose_medallion`) use wall-mounted oversized presentation. Marble muse bust (`marble_bust`) and clockwork aquarium (`mechanical_fish_tank`) use the existing freestanding oversized presentation. Prismatic cathedral roundel (`part_rose_roundel`), bronze cathedral pedestal (`part_rose_stand`) and peacock fan linkage (`part_throne_linkage`) are oversized restoration components, retaining their existing restoration-only ownership and acquisition rules. Total: 23 approved indoor oversized IDs (16 complete items, seven components), separate from eight Grand Acquisitions. No artwork, valuation, capacity, favorite protection or save format changes. Visual verification of this round remains pending.


- Director approval (2026-12-31), third round: Sovereign’s Clockwork Dragon (`clockworkdragon`), Imperial Clockwork Elephant (`imperial_elephant`), The Enchanted Ballet (`rest_ballet`), The Astronomer’s Orrery (`rest_orrery`), Automaton Puppet Stage (`automated_puppet_stage`) and Silver Grapevine Candelabrum (`silver_candelabrum`) are freestanding oversized displays; Bronze Stallion Sculpture (`bronze_stallion`), Carved Alabaster Urn (`marble_urn`) and Jeweled Cathedral Reliquary (`jeweled_reliquary`) use new decorative pedestal mounts (also applied to previously approved `marble_bust`); Javanese Batik Panel (`voss_batik_panel`) uses the wall mount. Mounts are presentation-only and do not occupy inventory. Completed oversized restorations use the showroom from protected restoration details. Components are evaluated independently; miniatures remain ordinary. Totals: 33 indoor oversized IDs (26 complete, seven components), plus eight estate-scale Grand Acquisitions. No valuation, inventory, protection, capacity, item art or save-format changes. Owner preview captures representative new items and decodes all ten at desktop/mobile sizes.

- Visual validation follow-up: existing Javanese batik artwork depicts a folded textile rather than an unfolded hanging panel. The approved oversized classification remains, but the textile uses a pedestal until suitable unfolded artwork exists. No art or valuation changes. Desktop and mobile browser capture of all ten decoded sprites succeeded before the mount correction; the new mount is covered by the updated regression test and preview workflow.

- Director correction after visual review: The Enchanted Ballet (`rest_ballet`) resembles a tabletop music box; return it to its original ordinary-size protected restoration presentation. Its components remain ordinary size, and its protected ownership, values, restoration rules and save identities are unchanged. Updated totals: 32 oversized indoor IDs (25 complete items, seven components), plus eight estate-scale Grand Acquisitions, for 40 large-scale catalog entries.

- Director visual refinement: replace the CSS-drawn pedestal placeholder with a genuine transparent, rendered Victorian ivory marble and gilt display-plinth sprite (`rooms/display-pedestal.webp`). Shared showroom and residential placement use the actual image, with its top plane aligned under each mounted item and bottom anchored to the floor. The pedestal is decorative only and does not change inventory, protection, valuations or save formats. Browser capture verifies the image decodes in both the shop and the residence.

- Director visual review: Sovereign’s Clockwork Dragon (`clockworkdragon`) and Imperial Clockwork Elephant (`imperial_elephant`) have decorative feet on their integral bases, so both now use the shared rendered marble pedestal in showroom and residential displays instead of resting on the floor. Updated complete antique display breakdown: 12 freestanding, seven pedestal-mounted, six wall-mounted (25 total); seven oversized restoration components and eight separate Grand Acquisitions remain unchanged.


## Director-approved mansion estate overhaul — draft (2026-12-31)
- Exact independent physical positions: 24 ordinary cabinets, four Private Exhibition Gallery oversized positions (including the mechanical concert organ), two Motor House road vehicles, one Railway Shed carriage, one Private Waterfront yacht and one Airship Hangar aircraft/airship; 33 total. No mansion photo album, destination paging, permanent reserve or shared extra storage. Apartment 4 and townhouse 12 + 2 remain unchanged. Ordinary exhibition cabinets are distinguished from the new oversized gallery in navigation.
- Existing eight Grand IDs route to their approved destinations. Exact director-approved source sprite masters were materialized, alpha checked, transparent canvas trimmed, very low alpha cleaned and optimized into independent WebP sprites under `rooms/estate-sprites/`; the original sepia auction/shop photo atlas and approved environment backgrounds remain unchanged. Car and motorcycle occupy separate positions, carriage aligns to tracks, yacht uses natural lateral cropping, aircraft have 43/73/94% room-width targets and suspended airship shadows. The organ uses its full-color sprite only in the mansion. Pedestal and wall placement reuse the shared approved showroom system.
- All placement limits are checked before transfer; a full matching destination blocks the move and explains why. Legacy conflicts are derived from preserved collection identities and shown in an explicit resolution view; existing items remain protected, and incoming transfers are blocked until all items fit. Returns respect current shop inventory, tier, sale display capacity and restoration workbench records. No automatic liquidation, sale, reset or permanent overflow slot.
- Level 3: local empire/management, Crown, merchandise expansion, restoration VM suites passed. Browser owner capture amended for actual sprite decoding, four gallery objects, two garage vehicles, each singleton, all three aircraft scales, ownership inspection and replacement, desktop/mobile; deployment remains unapproved pending director review. No economy, valuations, catalog additions or activation cinematics.

- Visual QA follow-up: initial capture exposed a shared `.estate-room` commercial auction CSS override; residential room class is now separate and the browser asserts each exact approved background. Owner preview run 53005424966 passed on 1440×900 and 390×844 with all eight sprites loaded, four gallery mounts, paired road vehicles, railway carriage, yacht, three distinct hangar scales, ownership certificate inspection, blocked second aircraft and safe replacement. Inspected the actual screenshots for all five facilities and three aircraft sizes. Yacht and railway intentionally crop at the scene edges while inspection retains full artwork. Airship shadows are present; no additional scene-anchor mooring ropes were drawn. Local Level 3 suites passed; broader site build/checks remain pending; no release authorized or deployed. Draft PR #529 remains the review vehicle.


## Grand Collection Expansion — December 31, 2026 (director-approved draft)

236 distinct catalog entries: 156 ordinary, 20 Voss-exclusive, 18 Grand Acquisitions, 10 repeatable masterpieces and 32 restoration components. 48 oversized finished antiques (20.34% of all catalog entries); 14 oversized components independently classified; all Grand Acquisitions use separate estate routing. New artwork: 43 alpha merchandise/restoration/part sprites and ten matching full-color estate sprites plus ten sepia acquisition photos. Source sheets retained in the director's Library bundle Cogs-and-Coin-Grand-Collection-Art-Masters.zip (libfile_8ee6e95a509c819197955fd6e72db3c9).

The Collector's Journal retains legacy atlas pages and six-common-item pages. New pages use up to six entries, avoiding single-item trailing pages by balancing the last spread; 18 Grand Acquisitions appear on three six-item pages. Cartographer restoration has a dedicated four-entry project page. Full journal 51 pages; all 236 entries once. Existing protected favorite behavior, stock photo book, saves, estate capacity (33 positions), and source probabilities unchanged. New furniture/instruments use floor or wall anchors, carousel horse and goddess use real pedestal artwork; fireplace surround is floor-grounded. Each new Grand Acquisition assigned to existing Motor House, Railway Shed, Waterfront, Hangar or Exhibition Gallery. New photographed major lots use public catalog midpoint opening 10–17% and rival ceilings with uncertainty (25–100% factor), rounded to existing bid increment. Old auction terms remain unchanged, including active saved offers. No hidden condition/authenticity/base influences auction terms. Grand Acquisitions are not eligible for existing private commissions; this is an existing source limitation and was not expanded. No increase to restoration component rate or Grand seller chance.

Local Level 3 discovery/engine regression: merchandise-expansion, Crown, empire, empire-management, timed auctions/phase-two/phase-three, restoration (all ten repeat cycles with distinct IDs, home retention, sale and reload), currency and sourcing passed. Seeded 12,000 Tier III seller draws gave 898 Grand Acquisitions (~7.48%); all 32 parts observed via existing sources (Tier II 12 parts, Tier III 32). Browser visual validation and full checkout asset tests pending draft PR check; no deployment from this branch.


**Visual and pacing evidence:** actual 1440×900 and 390×844 browser capture suite passed initial expansion at `ffe6f6b1` (run 53008597976), all 63 assets decoded, 10 new estate placements verified, 18-item grand journal and auction presentation verified. Period photos subsequently refined and final-scale capture requested. 100 seeded Tier II campaigns: Cartographer completed in 96/100 with median completion day 18 and median component spend £4,475; existing 3 projects retained. 10,000 seeded new-Grand public ceiling samples averaged approximately 54–57% of catalog midpoint with full uncertainty preserved. Full release validation pending; no deployment.


## Estate Liquidator — wholesale replenishment (2026-12-31, DEVTEST)

Unlocks on ownership of The Crown & Cog. First business opening following unlock (legacy qualifying saves start next opening), then every third in-game business day; saved anchor, independent seeded offer contents, per-shop order/decline status, no missed-order accumulation. Commercial districts opens supplier panel; active store first. Staffed operating owned locations may also be manually ordered for through the same panel using their own balances. Unowned, suspended, idle/unassigned stores ineligible. At opening staff first move available ordinary backroom items into ordinary display slots, then order only when ordinary shelf + resale backroom stock is strictly below half ordinary display capacity, with full legal space and operating expense reserve. Manual orders bypass stock threshold but not capacity or reserve. No extra visitor, negotiation, appraisal, XP, reputation, cash sweep, or personal bank debit; normal journal discovery, exact per-item equal cost allocation with remainder, single ledger and business event, actual ordinary shelf/backroom routing. Staff order debit is included in the day's net for the existing bank surplus sweep. Fixed prices as approved: £500 / 3 working-class, £1,200 / 4 merchant, £2,500 / 6 aristocratic. Supplier alone uses 90% Common, 8% Uncommon, 2% Rare; highest eligible Rare catalog guide upper bands £1,800 / £2,500 / £3,000, respectively, to avoid high-value outliers. Existing district pools, merchandise rarity, authenticity, conditions, values and other acquisition paths unchanged.

**Level 3 simulations:** 10,000 bundles per tier with normal condition/authenticity and actual buyer quote functions; mean potential proceeds £745 / £1,818 / £3,477; 28.87% / 18.11% / 18.03% below bundle price; mean true resale values £701 / £1,719 / £3,256. Potential proceeds assume every item encounters one representative buyer; realized sales differ. 12 paired 30-day campaigns per capital scenario across five staffed stores (all six owned; active store held fixed, no active-player purchases modeled): low capital = daily expenses + 80% bundle price; funded = 5× bundle price. Low capital: no orders, 468 reserve blocks, baseline and enabled identical (5 suspensions each, £3,072,971 aggregate profit, £3,089,635 bank transfers). Funded: 357/600 eligible orders, £522,500 supply cost; ordinary opening shelf utilization 27.8%→49.5%, empty opening days 8.67%→3.89%, revenue £11,425,714→£8,852,058, net cash trading profit £5,580,799→£3,881,800, bank transfers £5,620,655→£3,899,770, 0 suspensions/liquidations, 5 reserve blocks. Supplier improves availability rather than amplifying profits in this model (more stocked shops see more buyers and fewer sellers; mixed stochastic paths). Retain initial fixed prices pending director review; simulations are not guarantees. Scope includes all transaction, schedule and migration tests plus actual desktop/mobile supplier and ledger capture; no deployment until review and full checks.

### Director revision — sealed opening visit

Supersedes the previous management-panel and manual remote order presentation. Each delivery day the active shop receives the Estate Liquidator as a dedicated 8 AM opening supplier visit, using the director-approved character sprite and a closed wooden crate grounded on the counter in each of the six shops. Show quantity and fixed price only, not item name, image, rarity, condition, value, appraisal, or negotiation. Buy or decline; hold the pre-generated first ordinary visit without advancing time, consuming a visitor, changing reputation, or rerolling quotes. Resolve supplier before scheduled auction or Voss, while preserving any legacy in-progress encounters. Automatic staffed orders continue with their own shop balances; no separate remote manual route. Commercial Districts retains next delivery date and informational status only. Previous pricing, reserve/capacity, assortment, save schema, ledger, and schedule rules are unchanged. Existing responsive trade panel and new transparent sprites are used. Local Level 3 transaction and simulation suites passed; browser capture pending CI. No deployment.
