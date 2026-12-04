# Phase 14 DEVTEST reference

Browse Merchandise opens an inspection panel with the canonical item definition, current price, conditions, benefits and funds. Inventory uses the same inspection details. Prepared meals and recreational reading are used from Inventory. Survivor work assignments handle reusable books and fuel scavenging.

## Merchandise and trade

- Sunnyside Hardware retains construction supplies and equipment. Brushes and paint are both consumed. A painted room provides +1 Happiness regardless of subsequent repaints. New plumbing supplies are $5 per pipe and $12 per repair kit. Replacement ceiling tiles ($12) and flooring ($25) are stocked for future customization, with planned permanent bonuses of +1 and +2 Happiness.
- Camera Corner stocks Photo Album ($5, +1 Happiness) and Instant Camera ($40, +2). Hobby Workshop stocks model kits, trains, remote-control cars, craft kits and easels, plus future glue, sandpaper, craft knives and model building tools. The Greenhouse stocks decorative plants, seeds and planters, plus future soil, fertilizer, watering cans and gardening tools.
- Sunnyside Electrical Supply stocks $3 Batteries and $8 Fuel. Incandescent and colored bulbs fit floor lamps and give +1 Security or +1 Happiness when powered. Fluorescent tubes repair overhead lighting, which provides +1 Security only when the entire assignment is complete, the wiring is repaired, and the region is powered. Wire and an Electrical Repair Kit are both consumed by a wiring repair. The $8 Power Strip uses the former Extension Cord inventory ID. Powered equipment slot expansion remains deferred.
- The department store and Home Furnishings share the two rugs, armchair, sofa and single/double beds. Home Furnishings also stocks the recliner, sectional, queen bed, retail bunk, bookshelf, dining set, coffee table and wall art. New furnishings use the existing placement grid. The department store keeps blankets, portable radios and floor lamps. Trailhead Outfitters takes over the six camping and bedding products at their existing prices.
- Electrical Supply, Sunnyside Department Store, Electronic Horizons, The Toy Chest and Household Essentials stock the same $3 Batteries item. Trailhead continues to carry its existing shared battery supply. Batteries work without a grid or daily depletion. Cassette and vinyl media provide +1 each in a room with operational playback. Device bonuses retain their existing definitions.
- Health & Beauty sells Soap, Toothpaste, Shampoo and Hygiene Kits. Household Essentials shares cleaning supplies, garbage bags, batteries, blankets, incandescent bulbs, Power Strips and Soap, and adds Towels, Laundry Detergent and reserved equipment. Pharmacy sells the seven specified consumables as future medical supplies. Supermarket food, water bundles, seeds, canned ingredients and garbage bags remain available.
- The Copper Nickel retains ordinary offers and one negotiation per salvage item. Acre Gold & Silver buys coins and precious-metal salvage; Velvet Jewel buys jewelry and gemstones; Camera Corner buys found cameras; Needle & Groove buys collectible records. Specialists offer 125% of base value with no haggling. A pawnshop negotiation does not change a specialist offer. Retail vinyl and the scavenged Collectible Record have separate IDs.

## Power, fuel and water

Each location has one regional circuit. Install one $350 generator at each marked point, then switch it on or off from Regional Power.

| Installation point | Coverage |
| --- | --- |
| Central Atrium | Atrium, fountain, entrance, employee service corridor, maintenance, docks and both escalators |
| First-floor West Concourse | West storefront blocks and department store |
| First-floor East Concourse | East storefront blocks and supermarket |
| Food Court | Food court, all six restaurants and downstairs restrooms |
| Second-floor West Concourse | West storefront blocks and roller rink |
| Second-floor East Concourse | East storefront blocks, cinema and arcade |
| Upper Atrium Balcony | Balcony, upper restroom and employee service route including the hidden room |

Installation takes 15 minutes. Available fuel supports enabled generators in the table order when fuel is limited. Each supported generator consumes 1 Fuel at day close. Switching a generator off before day close frees its allocation. Refueling restores operation automatically while enabled. The first docks search yields 5 Fuel once. The existing 210-minute outside scavenging assignment can be used to salvage 2 Fuel. Fuel costs $8 at Electrical Supply.

The atrium uses standard cleaning tasks. The new overhead assignment takes eight tubes. The fountain restoration takes 60 minutes, one Hardware Kit and a reusable Basic Tool Kit, and can start after plumbing repair. It provides +2 Water per day and +2 community Happiness when operating. Plumbing requires one pipe and one kit. The atrium uses the existing environmental base artwork.

## Community and daily prices

Each person needs one Hygiene per day. A cleaned and plumbed restroom provides 3 daily capacity before supplies are spent. Towels provide 3 Hygiene for $5 and detergent provides 2 for $4. Each unmet Hygiene unit can reduce community Happiness by one served need. Hygiene alone does not trigger departures. Unused supplies carry forward.

Recreational reading takes 30 minutes, consumes one copy, and provides +1 shared Happiness for that day. Study takes 90 minutes. Handyman and Gardener guides cost $10, and Electrical and Plumbing guides cost $12. Books are reusable, with one concurrent learner per available copy. Learned skills persist and reduce applicable time by 25%. Naturally skilled workers retain their original bonuses. Gardener is reserved for the corresponding gardening rollout.

All restaurants retain their daily sample. Each has six bulk-purchasable menu items. The five standard prices are $2.50 for one food item, $4.50 with a side, $3.25 with a drink, $5 for a complete combo and $0.75 for a drink. Signature prices are $5.25 for the Kids’ Meal, $4.75 for the Large Fresh Fruit Smoothie, $9 for the Whole Pizza, $7.25 for the Taco Party Pack, $4.75 for the Footlong Sub, and $10 for the Family Dinner. Each shop rotates one 25%-off item per in-game day, rounded to the nearest cent. The selection is deterministic from the store and save day. Consuming a prepared item takes five minutes and grants its Food, Water and Happiness; its Happiness resets at the start of the next day. Purchases never award the temporary bonus.

## Save compatibility and scope

Existing inventory IDs, wiring, partially installed lighting, completed lighting, furnishings, survivors and save versions remain valid. Existing wiring and light repairs switch on when the region receives power. Installed recreational books return to inventory once on load; music is left installed. Generator and Hygiene data use the existing save envelope without a cloud schema change. Existing gardening, cooking and portable radio gameplay remains available. Advanced customization, powered slot capacity, new medical and gardening systems and additional repurposing remain deferred.
