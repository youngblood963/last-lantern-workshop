# Phase 16 — Second-floor merchandise and restoration

## Retail

| Shop | Additions and changes |
| --- | --- |
| Melody Junction | Buys salvaged guitars and rare instruments at 125% of pawn base value. Instruments already occur in future salvage. |
| Electronic Horizons and Portrait Studio | Existing merchandise and roles retained. |
| Stereo Central | Shared batteries, radio, cassette player and record player. Boombox $45 (+3 Happiness), home stereo $120 (+5), deluxe stereo $200 (+6). |
| Trailhead Outfitters | Keeps blankets, sleeping bags, tents, cots, heaters, batteries and the existing one-time Basic Tool Kit. Drops the eight listed cleaning, construction and electrical consumables from this shop only. Adds $12 battery lanterns and $25 binoculars. |
| Collector’s Cabinet | Trading cards $5 (+1 Happiness), figurines $15 (+1) and vintage memorabilia $25 (+2). Buys salvaged baseball cards at 125% of pawn base value. |
| Sporting Goods | Basketball $12 (+1 Happiness), football $10 (+1), baseball and glove $20 (+2), darts $15 (+2), table tennis $45 (+3), exercise equipment $75 (+3) and baseball bat $10. Stocks the same tents, batteries, lantern and binoculars sold at Trailhead. |
| The Toy Chest | Retains prices and $3 batteries. The board game gives +3 Happiness. A $4 jigsaw puzzle takes 45 minutes, is consumed and grants +2 Happiness for the current day. |
| Cosmic Comics | Shared $3 comics (+1 temporary Happiness) and $10 action figures (+1 while placed). One collectible comic can be scavenged from the future shop. The pawn base price is $40 and the specialist pays $50. |
| Paper & Prose Books and Paperback Place | Paper & Prose sells recreational books on odd days and instructional books on even days. Paperback Place offers the opposite section. The saved day determines the rotation. |
| Cinema | Bulk concessions include candy bar $1, box of candy $2, popcorn $2.50, soft drink $0.75, popcorn and drink combo $3, and movie snack bundle $5. Food, Water and Happiness apply upon consumption. |

Specialist offers apply only to distinct salvaged valuables and do not use haggling. Pawn negotiation previews a stable quote tied to the item's unique inventory ID. Closing a merchandise panel with the upper-right X returns to the shop without changing the save, quote eligibility, inventory, money or time.

A battery lantern contributes +1 Security with a battery pack placed in the same room, independent of regional electricity. Battery packs are reusable under the existing placement system. A baseball bat contributes +1 Security per occupied room. The boombox requires batteries and cassettes. Both mains-powered stereos require functional electricity and either cassettes or records, with media and equipment placed in the same room. Small tents provide 2 Bedding and 1 Warmth. Family tents provide 4 Bedding and 2 Warmth. Binoculars can be purchased and stored, with their scavenging use deferred.

## Restoration and saves

The balcony and upstairs employee service spaces receive cleaning assignments, with the balcony generator continuing to power its region. The upstairs restroom follows the existing fixture system. Cleaning and plumbing unlock fixture benefits as repairs finish. Drinking fountains provide 2 daily Water, sinks and toilets provide 2 Hygiene each, and powered overhead lights provide 1 Security. The existing upstairs count of six light tubes is retained.

The rink, cinema, arcade and upper shops use existing restoration tasks. The main entrance adds door repair (2 Hardware Kits and 2 Lumber, 60 minutes) and window repair (2 Glass and 1 Hardware Kit, 45 minutes). Each escalator adds an ordinary repair (2 Hardware Kits and 1 Electrical Repair Kit, 60 minutes). These repairs require the reusable Basic Tool Kit and award 10 RP each. Stair and escalator travel retain their existing rules and prices.

Residential limits are six at the Department Store, Supermarket, Central Atrium, Main Food Court, Golden Lantern, Roller Rink and Cinema. Standard retail and the arcade allow four. Small food court counters, concourses, restrooms, service rooms, docks, maintenance, entrances and escalators allow zero. Existing occupants and furnishings remain recorded and survivors can be reassigned through Community.

Existing installed puzzles return to inventory when loaded and can then be completed from Inventory. Existing restroom repair flags and placed equipment are preserved. Upstairs restroom Water and Hygiene now depend on fixture repairs instead of the previous generic contribution. The day already stored in local and cloud saves determines book stock, so no separate rotation data or schema change is needed.

The [revised endgame roadmap](PHASE_15.md#endgame-achievement-roadmap) lists ten future projects. Phase 16 implements only ordinary restoration and its existing day-to-day benefit system.

The future main-entrance Security project may include reinforced doors, secured windows, a security post, a guard sprite and fortified entrance artwork. The 1986 arcade retains its current gameplay. Original retro games, high scores, cabinet restoration, arcade Happiness and studio Easter eggs are deferred to a dedicated assignment. The roller rink retains its abandoned tent-city scenes.

## Artwork and verification

The targeted branding audit indexed 140 artwork references spanning 34 upper-floor locations and views. Printed merchandise, packaging, posters and storefront displays were screened at source resolution, with manual review of suspected marks. The following 34 replacement WebPs total 12,125,194 bytes. Originals are retained in the repository.

| Location | Corrected views |
| --- | --- |
| Electronic Horizons | Cleaned interior, Abandoned interior, 1986 interior |
| Stereo Central | Cleaned interior, Abandoned exterior, Abandoned interior, 1986 exterior, 1986 interior |
| Sporting Goods | Cleaned interior, 1986 interior |
| The Toy Chest | Abandoned interior, 1986 interior |
| Cosmic Comics | Cleaned interior, Abandoned interior, 1986 interior |
| Paperback Place | 1986 interior |
| Pixel Planet | Cleaned interior, Abandoned exterior, Abandoned interior, 1986 exterior, 1986 interior |
| Diamond Dugout | Abandoned exterior, Abandoned interior, 1986 interior |
| Model Makers | Abandoned interior, 1986 exterior, 1986 interior |
| Computer Connection | Abandoned exterior, Abandoned interior, 1986 exterior, 1986 interior |
| East Storefronts 1 | 1986 exterior |
| West Storefronts 1 | Abandoned exterior, 1986 exterior |

The existing store names, era distinctions and cleaned-state selection are retained. The review covered recognizable branding. Some lettering on small or weathered packaging and some game-screen details are too indistinct to identify reliably. Small historical model designations remain on some Model Makers box art, including Chevy Bel Air.

Verification included the complete Neon suite and artwork compiler tests, local Chromium checks at desktop and mobile viewport sizes, and a synthetic round trip against the hosted DEVTEST cloud-save endpoint. Browser checks covered X exits on both floors, uncommitted quantity and haggle menus, exact cinema charges, portal travel, QR rendering and recovery of a synchronized save in a separate mobile browser context.
