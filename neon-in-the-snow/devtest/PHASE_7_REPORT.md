# Neon in the Snow Phase 7

## Community and restoration

- Security uses one permanent mall-wide pool. Each completed bulb project and door lock adds one point, including in unoccupied rooms. The resource forecast, community concerns and daily resolution use the same calculation.
- Housing caps each room at four people, including the player and every member of a recruited family. Existing overcrowding appears in Housing and Concerns and can be resolved by moving occupants. Existing assignments and furnishings are retained.
- Warmth and Bedding remain local to the room. Multiple heaters and sleeping accommodations stack at their existing values. The interface uses Bedding while saves retain the established field name.
- The Food Court supports furnishing before cleaning. Installed props and the barrel display independently of the room's restoration artwork.
- Camera Corner and Sunnyside Pharmacy dropped inappropriate plumbing. Jewelry and record stores already excluded it. Finished work retains its earned RP. Existing supplies reserved for now-obsolete jobs are returned. Bathrooms, restaurant kitchens, the greenhouse and supermarket retain applicable plumbing.
- The Food Court bathroom has separate approach, entry, restoration and exit views, reusing the existing entrance and abandoned interior. The upstairs bathroom also gets the entry and exit flow.
- The drinking fountain awaits approval of its materials, reusable tools, time cost and daily yield. The proposed yield is 2 water per day. Existing water generation from qualifying plumbing continues at its prior rate.

## Day 1 audit

| Item | New game |
|---|---|
| Population | 1, including the player |
| Cash | $0.00 |
| Inventory | Empty. The optional introductory sample can add one slice of pizza. |
| Food | 0 by default. Taking the optional slice satisfies one food requirement. |
| Water | 0 |
| Security | 0 |
| Happiness | 0 |
| Warmth | 1 from the starting barrel fire |
| Bedding | 1 implicit campsite allowance inherited from Phase 6. No sleeping gear is granted or drawn. |
| Player housing | Food Court |
| Restoration Points | 0 |

The campsite satisfies the player's Warmth and Bedding requirements. Food, Water, Security and Happiness begin unmet by default.

## Lighting fixture counts

Counts come from visible overhead and fixed wall fixtures in the established interiors. Visually ambiguous or obscured fittings were estimated from the scene. Bulbs may be installed individually or in batches. The existing base cost is one bulb and five minutes per unit, with existing worker and workshop modifiers. Completed legacy lighting is grandfathered. Partial installs persist and give no Security. Completed lighting applies a brightened presentation without an image download for each bulb.

| Location | Bulbs | Location | Bulbs |
|---|---:|---|---:|
| Food Court | 7 | Loading Dock | 6 |
| First-floor bathroom | 3 | Upper-floor bathroom | 6 |
| Sunnyside Department Store | 17 | Sunnyside Supermarket | 10 |
| Burger Junction | 4 | Citrus Sunshine | 2 |
| Tony's Pizza Palace | 2 | The Taco Counter | 2 |
| Golden Lantern Kitchen | 2 | The Sandwich Counter | 5 |
| 101 Marigold Fashions | 6 | 111 The Velvet Jewel | 7 |
| 102 Walkaway Shoes | 13 | 112 Sunglasses & Accessories | 5 |
| 103 Hats & Things | 5 | 113 Needle & Groove Records | 4 |
| 104 Men's Fashion | 9 | 114 Hobby Workshop | 4 |
| 105 Pink Willow Boutique | 6 | 115 Paper & Prose Books | 5 |
| 106 Sunnyside Hardware | 7 | 116 Health & Beauty | 8 |
| 107 The Copper Nickel Pawn Shop | 7 | 117 Sunnyside Pharmacy | 4 |
| 108 Acre Gold & Silver | 8 | 118 The Greenhouse | 3 |
| 109 Camera Corner | 4 | 119 Home Furnishings | 12 |
| 110 Sunnyside Electrical Supply | 7 | 120 Household Essentials | 6 |

## Scavenging and storage

- New expeditions take 210 in-game minutes, down from 420. An expedition already underway in a legacy save keeps its saved time remaining. Every expedition draws from the existing loot pool and retains the existing resale values. Finite mall salvage continues to use its original per-location progress.
- The clock resolves assignments in timestamp order as it advances. The survivor's return notice appears in either era and clears from the save after delivery. Daily results still recap the day's assignments.
- Recovered valuables accumulate at the future Loading Dock. One basic debris cleanup reveals the Community Storage Box and releases pending loot. Collect All transfers valuables while physically at the future dock and costs zero minutes. Reload and portal travel keep uncollected loot.

## Artwork inventory

Generated cleaned backgrounds for the Food Court, Burger Junction, Citrus Sunshine, Tony's Pizza Palace, The Taco Counter, Golden Lantern Kitchen, The Sandwich Counter, the first-floor bathroom and the Loading Dock. Generated transparent sprites for the barrel fire and Community Storage Box. Existing abandoned backgrounds, bathroom approach and abandoned bathroom interior art were reused. Existing props remain tied to installed furnishings.

## Verification and release

All 27 automated tests passed. The tests exercised fresh and legacy saves, the 30-day campaign, multiple heaters, double bedding, relocation, mall-wide security, partial lighting and pending and collected dock loot.

Chromium passed the gameplay flow at a 1440 × 900 desktop viewport and an emulated iPhone 13 viewport. Both runs checked campsite prop rendering, furnishing before cleaning, bathroom entry and exit, assignment completion during a timed action in 1986, loading dock cleanup and collection, lighting progress across reload, and the nine-button limit in scene menus. No application exceptions or missing gameplay responses occurred in those runs.

Cleaned backgrounds are WebP assets loaded through the existing artwork cache. Scene lighting and furnishing overlays avoid reloads of the base scene for individual installations. The browser flow returned cached responses on revisits. Performance on a physical phone or a slow connection was not benchmarked.

Release scope is limited to `neon-in-the-snow/devtest/`. Daily drinking fountain output and the new restoration project are pending the owner decision.
