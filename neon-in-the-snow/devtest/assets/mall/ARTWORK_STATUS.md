# Neon in the Snow first-floor artwork audit

**Phase 4 status:** Incomplete. The mall map defines 45 first-floor locations and 146 required views (28 stores × 4 and 17 common locations × 2). The former 226-view estimate included 20 second-floor stores.

The four storefront corridor scenes and the Food Court gameplay wide shots supply the canonical storefront designs. The review compares sign colors, type, marks, entrance geometry, visible displays and shared fixtures. Storefront views are from inside the mall. The two anchor parents provide generic concourse context without legible anchor signage.

| Result | Views |
| --- | ---: |
| Previously complete and implemented | 66 |
| Previously generated and newly implemented | 0 |
| Newly generated and implemented | 30 |
| Corrected implementations | 30 |
| Remaining corrupt | 18 |
| Remaining visual continuity or view defects | 32 |
| Missing mappings or placeholder image slots | 0 |

Newly generated views are the same views counted under corrected implementations. Initially, 24 mapped files failed strict decoding. Chromium displayed parts of eight truncated 1986 interiors and reported artwork unavailable for the other 16. The corrupt files were already incomplete in the originating Git commits. No intact production originals were located.

| Location | 1986 approach | 1986 interior | Future approach | Future interior | Visual reference or finding |
| --- | --- | --- | --- | --- | --- |
| Marigold Fashions | Corrected | Corrected | Corrected | Corrected | Burgundy script sign and left-hand flower mark from West Storefronts 1. |
| Walkaway Shoes | Incorrect | Corrupt | Corrupt | Corrupt | Cream sign, red heel emblem and stripes from West Storefronts 1. |
| Hats & Things | Corrected | Corrected | Corrected | Corrected | Dark green script sign with hat emblem from West Storefronts 1. |
| Men's Fashion | Incorrect | Corrupt | Corrupt | Corrupt | Cream sign, blue lettering and portrait emblem from West Storefronts 1. |
| Pink Willow Boutique | Incorrect | Corrupt | Corrupt | Corrupt | Pink sign and willow emblem from West Storefronts 1. |
| Sunnyside Hardware | Incorrect | Corrupt | Corrupt | Corrupt | Red sign and hardware emblem from West Storefronts 2. |
| The Copper Nickel Pawn Shop | Incorrect | Corrupt | Corrupt | Corrupt | Cream sign with scales from West Storefronts 2. |
| Acre Gold & Silver | Incorrect | Corrupt | Corrupt | Corrupt | Dark sign and gold emblem from West Storefronts 2. |
| Camera Corner | Corrected | Existing | Corrected | Existing | Cream fascia with blue camera icon and colored stripes. |
| Sunnyside Electrical Supply | Corrected | Existing | Corrected | Existing | Dark fascia with lightning-bolt emblem. |
| The Velvet Jewel | Corrected | Existing | Corrected | Existing | Burgundy script sign with gemstone emblem. |
| Sunglasses & Accessories | Corrected | Existing | Corrected | Existing | Dark fascia with diagonal orange and yellow stripes. |
| Needle & Groove Records | Corrected | Existing | Corrected | Existing | Dark fascia with vinyl record emblem. |
| Hobby Workshop | Corrected | Existing | Corrected | Existing | Cream fascia, blue model-plane emblem and fine stripes. |
| Paper & Prose Books | Incorrect | Existing | Incorrect | Existing | Green fascia and lettering from East Storefronts 1. |
| Health & Beauty | Incorrect | Existing | Incorrect | Existing | Burgundy fascia and script from East Storefronts 2. |
| Sunnyside Pharmacy | Corrected | Existing | Corrected | Existing | Blue fascia and pharmacy emblem from East Storefronts 2. |
| The Greenhouse | Incorrect | Existing | Incorrect | Existing | Cream fascia with green script and plant emblem. |
| Home Furnishings | Incorrect | Existing | Incorrect | Existing | Cream fascia with house emblem from East Storefronts 2. |
| Household Essentials | Incorrect | Existing | Incorrect | Existing | Burgundy fascia from East Storefronts 2. |
| Main Entrance | Existing | — | Existing | — |  |
| Central Atrium | Existing | — | Existing | — | Future view reuses the opening atrium. |
| Grand Fountain | Existing | — | Existing | — |  |
| Food Court | Existing | — | Existing | — | The gameplay wide shots are the canonical reference for the six counters. The cinematic Food Court uses a different layout. |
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
| Tony's Pizza Palace | Incorrect | Incorrect | Incorrect | Incorrect | Pizza slice and checkerboard on cream from the Food Court. Separate intro shots have a different wordmark. |
| The Taco Counter | Incorrect | Incorrect | Incorrect | Incorrect | Taco and stripes on cream from the Food Court. |
| Golden Lantern Kitchen | Incorrect | Incorrect | Incorrect | Incorrect | Gold lantern on brown wood from the Food Court. |
| The Sandwich Counter | Incorrect | Incorrect | Incorrect | Incorrect | Sandwich and pale stripes on dark green from the Food Court. |

## Verification

Chromium rendered the original 146 slots at 1440 × 900 and at an emulated 390 × 664 mobile viewport. The baseline had 16 rendering failures per profile. Strict file decoding identified eight additional partial images. Changed views are checked against their era and camera mappings and against the containing artwork viewport. Mobile verification uses browser emulation.

The restoration browser smoke test clears Food Court debris, checks that it awards 20 RP, and reloads to confirm completion persists. The existing mall and economy test suites cover movement, travel, save migration, commerce, material use, paint variants and all eight restoration rewards.

No game logic, save schema, second-floor assets, or public PLAYTEST files are included in the artwork commits.
