# Neon in the Snow · Phase 6 DEVTEST

Restoration now moves through Clean, Repair, and Repurpose. The menu shows the current unfinished tasks and caps standard action menus at nine. Facility conversions and management use contextual menus. The supermarket sells a pack of ten garbage bags for $1.99. Removing garbage uses one bag and clearing debris uses no materials.

Ordinary retail stores support lighting, electrical, lock, paint, and heat repairs. Plumbing is available at the public restrooms on both floors, six food court restaurants, Camera Corner, Pharmacy, Greenhouse, and the supermarket. Working plumbing produces 4 water per day. Both restrooms can be entered in 1986 and the future. There are still six survival needs.

Players can preview, install, move, and remove individual furnishings with mouse or touch. Installation uses the existing action cost and moving is free. Placements persist relative to the scene artwork. Changing facilities preserves independent furnishings and artwork does not award extra capacity. Overhead bulb repairs now affect room lighting. A floor lamp sprite requires an installed floor lamp.

Resources presents current stock, scheduled changes, projected stock and shortages. Daily reports show needs, resources, finances, restoration, community and next-day priorities. Inventory is grouped by purpose. The Community Log persists milestones and outcomes. Community management separates housing, recruitment and assignments. Action notices fade after about four seconds.

## Restoration points

| Award | RP |
| --- | ---: |
| Clear debris, remove garbage, remove graffiti, sanitize interior | 5 each |
| Replace bulb, replace door lock, paint walls | 5 each |
| Repair wiring, plumbing, major heating | 10 each |
| Finish required cleaning or repairs for the room | 10 per phase |
| First facility conversion at a location | 15 |
| First installation of each eligible furnishing type across the campaign | 5 |
| Food Court legacy debris, tables, graffiti, repaint and seating | 20, 15, 15, 25, 30 |
| Tony’s legacy glass, graffiti and repaint | 40, 15, 25 |

The eight legacy projects retain their original 185 RP total. Repeated installation, moving, removal and reconversion do not award additional RP. Restoration phase awards apply to eligible rooms, with no new generic concourse points in this release. Existing completed work remains recorded without retroactive rewards.

Recruitment opens one roster group per 50 cumulative RP while candidates remain. Offers are available on the arrival day and the next day. Expired or declined members do not refill offers. Family members move as a group and housing assignment checks real capacity. Save migration retains old milestones, existing survivors and completed work. Pending plumbing in ineligible stores is canceled and supplies are refunded.

## Artwork

| Location | Added states |
| --- | --- |
| 101 Marigold Fashions | Cleaned and repaired |
| 102 Walkaway Shoes | Cleaned and repaired |
| 103 Hats & Things | Cleaned and repaired |
| 104 Men’s Fashion | Cleaned and repaired |
| 105 Pink Willow Boutique | Cleaned and repaired |
| 106 Sunnyside Hardware | Cleaned and repaired |
| 107 The Copper Nickel Pawn Shop | Cleaned and repaired |
| 108 Acre Gold & Silver | Cleaned and repaired |
| 109 Camera Corner | Residential quarters, dormitory, community kitchen, indoor garden, recreation room, workshop, security station, storage facility |
| 110 Electrical Supply | Cleaned and repaired |
| First-floor and second-floor public restrooms | 1986 and abandoned interior for each floor |

The new illustrations use existing location artwork as a reference. Camera Corner retains its prior abandoned, cleaned and repaired images. Dedicated conversion art outside Camera Corner remains future work. These facilities still function and use the available restoration artwork. Western storefront placements use room-specific boundaries. Other rooms use conservative fallback placement bounds.

## Map and travel

The interface reuses both approved floor plans with interactive store and section markers. Live directory labels reflect the current map data, including restoration and facility status. Some lettering printed in the original artwork predates the current directory. Ordinary adjacent travel and map-initiated adjacent travel both cost five minutes. No separate player-facing long-range fast travel was present in the Phase 5 baseline. The existing DEVTOOLS jump is a separate untimed test feature.

## Verification

All 22 automated tests passed, including restoration requirements, stock, plumbing migration, reward deduplication, furnishing removal, family recruitment and expiry, housing, and simulated 30-day campaign resolution. The automated browser walkthrough passed at 1366×650 desktop, 390×664 touch portrait and 568×320 touch landscape. It covered Camera Corner’s full phase progression, overhead lighting, placement and free movement, persistence and occupancy, map selection, resources, housing, recruitment, Community Log and the daily report after reload. The scene had no browser-page scrolling in these tests. The browser walkthrough used seeded inventory and did not play 30 full days through the UI.
