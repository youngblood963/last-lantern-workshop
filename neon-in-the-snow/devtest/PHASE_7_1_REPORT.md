# Neon in the Snow Phase 7.1

| Purchase classification | Examples | Purchase behavior |
| --- | --- | --- |
| Consumable Supplies | Paint, bulbs, lumber, food and water | Repeat purchases with quantity selection |
| Installable Equipment | Heaters, sleeping bags, cots and other furnishings | Repeat purchases with quantity selection |
| Permanent Equipment | Basic Tool Kit | One unit per purchase. Owned equipment disappears from stock. |

Sunnyside Hardware lists the Basic Tool Kit as reusable and offers a single $20.00 purchase at the existing five-minute shopping cost. The economy checks ownership and quantity at the point of sale. The same stock and purchase rules apply across retailers and menus, and the classification can be assigned to future equipment in the catalog.

Existing duplicate kits retain their quantities and cash balances. Ownership also recognizes kits already placed in community storerooms, where they remain accessible to players and survivors for applicable work. Existing artwork, restoration material requirements and reusable brush behavior are preserved.

## Verification

- All 29 automated tests passed. Coverage includes the Toolkit price, one-unit limit, duplicate purchase rejection, repeated repairs, survivor use, saved duplicates and stored ownership, a day transition, a reload, and portal travel. The retail tests continue to cover quantities, prices and bundle sizes for repeatable catalog items.
- Chromium desktop and iPhone 13 emulation passed shop availability, reusable labeling, absence of a quantity input, the single purchase, reload persistence, legacy duplicate retention, bulk lumber, and repeated heater and sleeping bag purchases. The mobile check used emulation.
- Release scope is confined to Neon in the Snow DEVTEST.
