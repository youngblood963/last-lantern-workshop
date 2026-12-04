# Neon in the Snow first-floor artwork audit

**Phase 4 status:** First-floor mall gameplay views complete. The mall map defines 45 first-floor locations and 146 required views (28 stores × 4 and 17 common locations × 2). The former 226-view estimate included 20 second-floor stores.

The four storefront corridor scenes and the Food Court gameplay wide shots supply the canonical storefront designs. The review compares sign colors, type, marks, entrance geometry, visible displays and shared fixtures. Storefront views are from inside the mall. The two anchor parents provide generic concourse context without legible anchor signage.

| Result | Views |
| --- | ---: |
| Previously complete and implemented | 66 |
| Previously generated and newly implemented | 0 |
| Newly generated and implemented | 80 |
| Corrected implementations | 80 |
| Remaining corrupt | 0 |
| Remaining visual continuity or view defects | 0 |
| Missing mappings or placeholder image slots | 0 |

In addition to the 146 exploration views, the opening artwork reuses three matching mall views and has one newly generated campfire illustration.

Newly generated views are the same views counted under corrected implementations. Existing indicates a previously implemented view retained after review. Initially, 24 mapped files failed strict decoding. Chromium displayed parts of eight truncated 1986 interiors and reported artwork unavailable for the other 16. The corrupt files were already incomplete in the originating Git commits. No intact production originals were located.

| Location | 1986 approach | 1986 interior | Future approach | Future interior | Visual reference or finding |
| --- | --- | --- | --- | --- | --- |
| Marigold Fashions | Corrected | Corrected | Corrected | Corrected | Burgundy script sign and left-hand flower mark from West Storefronts 1. |
| Walkaway Shoes | Corrected | Corrected | Corrected | Corrected | Cream sign, red heel emblem and stripes from West Storefronts 1. |
| Hats & Things | Corrected | Corrected | Corrected | Corrected | Dark green script sign with hat emblem from West Storefronts 1. |
| Men's Fashion | Corrected | Corrected | Corrected | Corrected | Cream sign, blue lettering and portrait emblem from West Storefronts 1. |
| Pink Willow Boutique | Corrected | Corrected | Corrected | Corrected | Pink sign and willow emblem from West Storefronts 1. |
| Sunnyside Hardware | Corrected | Corrected | Corrected | Corrected | Red sign and hardware emblem from West Storefronts 2. |
| The Copper Nickel Pawn Shop | Corrected | Corrected | Corrected | Corrected | Scales emblem and stacked wordmark from West Storefronts 2. The canonical panels are cream in 1986 and dark in the future. |
| Acre Gold & Silver | Corrected | Corrected | Corrected | Corrected | Dark sign and gold diamond from West Storefronts 2. The diamond follows each era’s corridor artwork. |
| Camera Corner | Corrected | Existing | Corrected | Existing | Cream fascia with blue camera icon and colored stripes. |
| Sunnyside Electrical Supply | Corrected | Existing | Corrected | Existing | Dark fascia with lightning-bolt emblem. |
| The Velvet Jewel | Corrected | Existing | Corrected | Existing | Burgundy script sign with gemstone emblem. |
| Sunglasses & Accessories | Corrected | Existing | Corrected | Existing | Dark fascia with diagonal orange and yellow stripes. |
| Needle & Groove Records | Corrected | Existing | Corrected | Existing | Dark fascia with vinyl record emblem. |
| Hobby Workshop | Corrected | Existing | Corrected | Existing | Cream fascia, blue model-plane emblem and fine stripes. |
| Paper & Prose Books | Corrected | Existing | Corrected | Existing | Green fascia and lettering from East Storefronts 1. |
| Health & Beauty | Corrected | Existing | Corrected | Existing | Burgundy fascia and script from East Storefronts 2. |
| Sunnyside Pharmacy | Corrected | Existing | Corrected | Existing | Blue fascia and pharmacy emblem from East Storefronts 2. |
| The Greenhouse | Corrected | Existing | Corrected | Existing | Cream fascia with green script and plant emblem. |
| Home Furnishings | Corrected | Existing | Corrected | Existing | Cream fascia with house emblem from East Storefronts 2. |
| Household Essentials | Corrected | Existing | Corrected | Existing | Burgundy fascia from East Storefronts 2. |
| Main Entrance | Existing | — | Existing | — |  |
| Central Atrium | Existing | — | Existing | — | Future view reuses the opening atrium. |
| Grand Fountain | Existing | — | Existing | — |  |
| Food Court | Existing | — | Existing | — | The gameplay wide shots are the canonical reference for the six counters. The opening uses the same layout and a matching campfire view. |
| Employee Service Corridor | Existing | — | Existing | — |  |
| Hidden Storage Room | Existing | — | Existing | — | Future view reuses the opening portal reveal. |
| Maintenance Center | Existing | — | Existing | — |  |
| Loading Docks | Existing | — | Existing | — |  |
| Public Restrooms | Existing | — | Existing | — |  |
| West Escalator | Existing | — | Existing | — |  |
| West Concourse | Existing | — | Existing | — |  |
| West Storefronts 1 | Existing | — | Existing | — |  |
| West Storefronts 2 | Existing | — | Existing | — |  |
| East Escalator | Existing | — | Existing | — |  |
| East Concourse | Existing | — | Existing | — |  |
| East Storefronts 1 | Existing | — | Existing | — |  |
| East Storefronts 2 | Existing | — | Existing | — |  |
| Sunnyside Department Store | Existing | Existing | Existing | Existing | No legible anchor signage visible in the parent concourse. Existing paired anchor art. |
| Sunnyside Supermarket | Existing | Existing | Existing | Existing | No legible anchor signage visible in the parent concourse. Existing paired anchor art. |
| Burger Junction | Corrected | Corrected | Corrected | Corrected | Cream burger and orange stripes on wood from the Food Court. The old future interior repeated the storefront angle. |
| Citrus Sunshine | Corrected | Corrected | Corrected | Corrected | Orange half and leaves on cream from the Food Court. |
| Tony's Pizza Palace | Corrected | Corrected | Corrected | Corrected | Pizza slice and checkerboard on cream. The opening uses the matching interior views. |
| The Taco Counter | Corrected | Corrected | Corrected | Corrected | Taco and stripes on cream from the Food Court. |
| Golden Lantern Kitchen | Corrected | Corrected | Corrected | Corrected | Gold lantern on brown wood from the Food Court. |
| The Sandwich Counter | Corrected | Corrected | Corrected | Corrected | Sandwich and pale stripes on dark green from the Food Court. |

## Verification

Chromium rendered the original 146 slots at 1440 × 900 and at an emulated 390 × 664 mobile viewport. The baseline had 16 rendering failures per profile. Strict file decoding identified eight additional partial images. The release candidate passed all 146 browser checks per profile with zero mapping, decode, aspect ratio, or overflow failures. Strict file decoding passed for all 146 exploration views and all 12 opening images. All 12 Node tests passed. Mobile verification uses Chromium iPhone 13 emulation, with a 390 CSS pixel viewport width.

The restoration browser smoke test clears Food Court debris, checks that it awards 20 RP, and reloads to confirm completion persists. The existing mall and economy test suites cover movement, travel, save migration, commerce, material use, paint variants and all eight restoration rewards. The browser smoke test also travels from Tony’s Pizza Palace to the hidden portal and crosses into 1986 with the restoration points intact.

The artwork commits are scoped to Neon in the Snow DEVTEST. The Git history for this file provides the release commits. Artwork production used the existing scene files as image references, with rejected or interrupted generations retried before implementation.

### Phase 10 archive

Store 205 now uses the four Trailhead Outfitters scenes under `trailhead-outfitters/`. The four previous Miniature Workshop originals remain archived at `miniature-workshop/` and their existing immutable artwork URLs remain valid. The current game no longer references them.

The corrected directory artwork lives in `../maps/ground-directory.webp` and `../maps/upper-directory.webp`. Its retail and common-area labels come from the implemented mall data through `tools/neon-map/directory-art.mjs`. The original floor-plan illustrations remain available as source artwork.

## Phase 11 portal artwork

The Employee Corridor has matching 1986 and future WebP scenes. The relocated Hidden Room reuses the existing blue-light discovery, revealed portal, and 1986 room artwork. The old pizzeria back-room intro and unused 1986 storage-room intro images remain archived at their original tracked paths (`intro_08_abandoned_pizzeria.png` and `intro_11_storage_room_1986.webp`).

## Phase 12 first-floor continuity and cleaned artwork

The current floor has 44 accessible locations and 146 foundational views. Stores and the food court restrooms have separate approach and interior views. Common areas without a separate entrance action have one environmental view per era. The two food court restroom entrances now match the food court's tile and trim in both eras. Both upstairs entrances and all restroom interiors retain their existing artwork.

All 31 first-floor locations with an existing cleaning mechanic now have a distinct cleaned view. Twelve previously missing views cover stores 111–120, Sunnyside Department Store, and Sunnyside Supermarket. The new Men's Fashion cleaned scene corrects an image that showed electrical supply shelving instead of the store's interior. The original file remains in the repository. The other 18 existing cleaned scenes remain in use, including Camera Corner. Common areas without a cleaning mechanic retain their era-specific views.

The new cleaned interiors retain the abandoned scenes' retail identity, fixed layout and visible deterioration. Existing repaired and repurposed artwork stays in use where already implemented.

## Phase 13 second-floor continuity and cleaned artwork

The upper floor has 34 locations and access to both shared escalators. Dedicated balcony, concourse, storefront-block, employee vestibule, and attraction scenes cover both eras. The escalators now show their upper landing when approached from the balcony, using the existing travel history. Their ground-floor approaches retain the original artwork. The two vestibule views replace previous references to the employee corridor and lower service hallway.

The cinema has a ticket entrance and concessions lobby. The arcade has a branded entrance and a cabinet-lined interior. The roller rink retains its oval floor and rails in both eras, with the abandoned tent city on the future skating floor. All three attractions have cleaned interiors that retain their original architecture and visible wear. The restroom entrances on both floors, the hidden portal room, and the employee corridor retain their existing artwork and navigation.

The upstairs restroom uses its new cleaned art through the existing cleaning workflow. The 20 upstairs retail stores and three attractions have cleaned interior artwork registered for future restoration work. Their availability for restoration remains as it was before this assignment. Walk-through common areas have one view per era and no cleaned state.

Across both floors, 78 distinct locations have 266 foundational views, including four upper landing views for the shared escalators. There are 55 registered cleaned views. The current game can reach 32 of them through its existing restoration actions.
