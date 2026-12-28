# Cogs & Coin™ — Game Design Bible
**Last Lantern Workshop™ · v0.4 · 2026-12-28**
Official title: **Cogs & Coin™**. Shop 1: The Rusty Cog. The previous working title was The Brass Broker. Protected URL remains unchanged.

## Vision
A cozy, atmospheric Victorian steampunk trading and collecting game. Each interaction should present a decision, discovery or reward. The player operates a working-class pawnshop from behind the counter, learns to recognize curios, balances liquidity and collectibles, and eventually earns access to more prestigious shops. No public launch is authorized.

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
Type = `id,name,tier,lo,hi,group,art,guide`. The table gives provisional values for genuine, sound-condition pieces, not guaranteed asking or resale prices. Instance = `uid,id,condition,auth,base,value,appraised,paid,day`. Instance UID is unique even for the same type. Seller type rarity rolls first by tier weight, then selects among all tier items, with customer category preference (65% if matching). All types stay reachable; condition and authenticity roll independently of customer and tier. No label exposes rarity before knowledge/appraisal.

| Tier | Types | Weight |
|---|---:|---:|
| Common | 12 | 50% |
| Uncommon | 8 | 30% |
| Rare | 5 | 15% |
| Epic | 3 | 4% |
| Legendary | 2 | 1% |

A condition is uniformly sampled: Worn .55; Fair .80; Good 1; Excellent 1.22. Authenticity: Imitation 18% (.025), unverified replacement parts 15% (.42), Genuine 67% (1). Base is uniformly sampled in its type band; simulated value is base × condition × authenticity, rounded to a minimum of £1. An imitation legendary can therefore be worth less than a sound genuine common. Sellers sometimes overestimate imitations; ask uses 62–98% of perceived value, with floor adjusted by character and knowledge. Actual buyer offer is not guaranteed by guide or appraisal. Base prices, rarity, probabilities and buyer budgets are intentionally tunable.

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
- 10 XP per completed negotiated or accepted purchase/sale; 30 XP per level. At Lv1: guide and visible wear, not a full value estimate. Lv2: explicit condition clue; Lv3: tentative authenticity clue; Lv4: estimated type rarity and resale range ±30%. Knowledge unlocks progressively better purchase floor (3.5% per additional level, capped at 22%). Information is an estimate unless paid appraisal reveals simulated condition, authenticity, type rarity and estimated resale value. Even full estimate does not guarantee buyers.
- Appraisal starts £5 paid upfront. Every three completed paid appraisals reduces fee £1, minimum £2, independent of XP. Repeat appraisal on same instance is blocked. Works for visiting seller, sale stock and personal cabinet; state travels with the instance.

## Shop progression (data only; provisional)
| Shop | Name | Capacity | Required level | Cash required | Tier weights |
|---|---|---:|---:|---:|---|
| 1 | The Rusty Cog | 6 | 1 | £0 | 50/30/15/4/1 |
| 2 | TBD | 10 | 5 | £750 | 35/33/22/8/2 |
| 3 | TBD | 14 | 10 | £2,500 | 20/30/30/15/5 |

No Shop 2/3 scene, customer roster, advancement button or travel implementation in this pass. Both knowledge and cash required for eventual unlock. All numbers and later weights require owner approval. High-value buyers are deliberately scarce at Shop 1; assess viable options for rare/legendary liquidation without compromising cabinet safety.

## Implemented vs. planned
Implemented: approved 12-cell customer atlas, daily mixed trades, nine unique visitors, 30 item types, five weighted tiers, distinct type/instance data and independent condition/authenticity; cash, reputation, inventory, cabinet, clock/lighting, appraisal loyalty and knowledge; new versioned save; shop progression configuration.

Not final: browser and protected DEVTEST validation of the photorealistic roster, 21 item art sprites, full economy tuning, later shops and customer behavior, campaign length, unlock conditions, collection expansion, other features. No public storefront link added. Official title updated; route and save keys unchanged.

## QA
- Node deterministic tests (`devtest/tests/demo.cjs`): 100,000 item rolls, all 30 reachable, sample counts 50,077 / 30,058 / 15,033 / 3,879 / 953; daily uniqueness and all 12 customers; fees/loyalty; invalid negotiation and clock; distinct instance IDs; shelf capacity; cabinet protection; margins and XP; save/reload; four-day playthrough; account reconciliation; insolvency. Seeded four-day route finishes with £479 and 330 XP (balance smoke, not proof of final tuning).
- Browser verification script `devtest/tests/browser.py`: all customer cells and all item states, actual rendered image pixels, clock, appraisal, purchase, shelf, cabinet, save/reload, mobile width. Local Chromium executable unavailable, so the repository’s dedicated Brass Broker workflow runs the browser check. First CI attempt verified visible pixels for all 12 sprites and all 30 merchandise states, but the final network assertion caught a failed image request during the toggling/reload test. The revised test independently decodes all three assets and reports failed requests other than explicit known-asset cancellations. Final validation status is tracked in PR #459.

