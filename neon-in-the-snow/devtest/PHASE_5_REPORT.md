# Neon in the Snow Phase 5 DEVTEST

The 30-day campaign runs from 8:00 AM to 10:00 PM each day using action time. The clock pauses between actions. Players can finish early and review results before advancing. Day 30 ends at the campaign assessment.

For current restoration recipes, retail stock, and salvage values, see the [Material and Economy Audit](MATERIAL_ECONOMY_AUDIT.md). The values below record the original Phase 5 build.

## Initial balance

| System | Initial values |
| --- | --- |
| Travel, store entry and exit, successful trade, bulb replacement and sleeping bags | 5 minutes |
| Portal travel, inspection, browsing and haggling | Free |
| Heater installation | 10 minutes |
| Salvage, furniture installation and lock replacement | 15 minutes |
| Cleaning, planting, harvesting and cooking | 30 minutes |
| Painting, plumbing and electrical repairs | 60 minutes |
| Beds and facility conversion | 120 minutes |
| Bunk beds | 180 minutes |
| Major heating repair | 240 minutes |
| Outside scavenging | 420 minutes, 75% chance of one existing low-value find |
| Crop growth | Three days, three ingredients per harvest or six with a farmer |
| Food preparation | Two units per ingredient or four with a cook |
| Repaired plumbing | Four units of renewable water per room per day |
| Survivor arrivals | 2, 3, 3, 4, 4, 5 and 5 people at 3, 6, 10, 15, 20, 25 and 30 unique accomplishments |
| Professional duration bonuses | 50% shorter eligible work |
| Security assignments | 1 security, or 2 with a security guard |
| Dormitory, recreation room, security station | +2 shelter, +3 happiness and +3 security respectively |
| Community kitchen and workshop | Cooking at 75% of base duration and eligible repairs at 80% of base duration |
| Pawn shop furnishing buyback | Half retail price, with a base valuation of $22 for crafted beds and bunks |

The Food Court camp starts with one shelter and warmth for the player. Each person needs one food, water, shelter, warmth, security and happiness per day. Consumables are assigned in recruitment order after the player, while permanent capacities depend on housing. Stored supplies deliberately set aside in a storage facility are available after retrieval. A shortage produces a complaint after one day, a warning after two, and departure after three consecutive days of the same unmet need. Dependents count as people and travel with their family group.

## Implemented and verified

- Time costs are visible before committing. The clock and work orders survive reloads. Failed actions leave time unchanged.
- Daily resolution records needs, consumption, production, transactions, work, new arrivals, concerns and departures. Refreshing a completed day preserves the report without consuming resources again.
- Store restoration runs through each existing first-floor interior. All four cleaning tasks unlock housing, furnishing and facility conversion. Legacy restoration still awards its established RP and completed work counts toward arrival milestones.
- Recruitment previews communal shortages. Families accept and depart together. Worker professions are fixed, jobs run concurrently, materials are reserved, and unfinished work carries overnight.
- Housing affects capacities and the predefined Steve/Frank preference. Work and shortage notifications fade and the underlying concerns remain available in Community and daily results.
- Indoor crops, cooking, potable water, and off-site scavenging replenish the economy. Existing merchandise, offers, haggling, and one-time mall salvage remain supported.
- DEVTOOLS can seed supplies, manipulate the clock, trigger arrival milestones, clean and equip rooms, accelerate a crop, and resolve test days. Ordinary gameplay retains its eligibility checks.

## Artwork and verification

Camera Corner now transitions from its original abandoned interior to a cleaned version and to a repaired-lighting version after electrical repairs. Both variants derive from the original scene. Other stores use their original artwork until matching visual states are produced.

The shared transparent furnishing atlas includes a sleeping bag, beds, bunk bed, heater, lamp, furniture, planter, planted crop and radio. Occupancy uses a generic adult sprite. The scene shows up to six placements per room, with a custom set of positions for Camera Corner and standard positions elsewhere. Additional room-specific placements, character portraits, and cleaned or repaired room artwork remain open art work.

Unit checks cover clock guards, legacy saves, cleaning, furnishing removal, housing, one-time milestones and daily resolution, family departures, concurrent assignments, profession effects, crop timing, cooking, water and scavenging. Chromium browser checks cover timed travel, free inspection, restoration artwork, recruitment and daily save/reload at 1366×650, 390×664 and 667×375. The existing single-screen matrix covers 20 scenes at each of 13 viewport sizes, including the ten-action Food Court.

The release is scoped to Neon in the Snow DEVTEST.
